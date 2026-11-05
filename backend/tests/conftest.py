"""Fixtures compartidas.

- `client`: la app por ASGI (sin lifespan: el pool real no se abre).
- `db_conn`: conexión a la base de DATABASE_URL dentro de una transacción que se revierte al
  terminar; los services la usan porque `db.transaction()` se reemplaza por savepoints sobre
  ella. Sin DATABASE_URL (CI) los tests que la piden se saltan (open-questions Q-22).
- `crear_token`: JWT ES256 firmado con una clave local; `verificador_de_prueba` hace que la API
  confíe en esa clave en lugar del JWKS de Supabase.
"""

import time
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from types import SimpleNamespace
from typing import Any
from uuid import UUID, uuid4

import jwt
import psycopg
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from httpx import ASGITransport, AsyncClient
from psycopg.rows import DictRow, dict_row

from app.core import db
from app.core.config import get_settings
from app.core.security import VerificadorJWT, get_verificador
from app.main import app

ISSUER = "https://proyecto-de-prueba.supabase.co/auth/v1"
AUDIENCE = "authenticated"

Conn = psycopg.AsyncConnection[DictRow]
CrearToken = Callable[..., str]
CrearUsuario = Callable[..., Awaitable[UUID]]


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c


@pytest.fixture(scope="session")
def clave_privada() -> ec.EllipticCurvePrivateKey:
    return ec.generate_private_key(ec.SECP256R1())


class _JWKSLocal:
    def __init__(self, clave: ec.EllipticCurvePrivateKey) -> None:
        self._publica = clave.public_key()

    def get_signing_key_from_jwt(self, _token: str) -> Any:
        return SimpleNamespace(key=self._publica)


@pytest.fixture(autouse=True)
def verificador_de_prueba(clave_privada: ec.EllipticCurvePrivateKey) -> Any:
    verificador = VerificadorJWT(_JWKSLocal(clave_privada), audience=AUDIENCE, issuer=ISSUER)
    app.dependency_overrides[get_verificador] = lambda: verificador
    yield
    app.dependency_overrides.pop(get_verificador, None)


@pytest.fixture
def crear_token(clave_privada: ec.EllipticCurvePrivateKey) -> CrearToken:
    def _crear(sub: UUID, *, vence_en: int = 3600, aud: str = AUDIENCE) -> str:
        ahora = int(time.time())
        payload = {
            "sub": str(sub),
            "aud": aud,
            "iss": ISSUER,
            "iat": ahora,
            "exp": ahora + vence_en,
            "role": "authenticated",
        }
        return jwt.encode(payload, clave_privada, algorithm="ES256", headers={"kid": "prueba"})

    return _crear


def auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
async def db_conn(monkeypatch: pytest.MonkeyPatch) -> AsyncIterator[Conn]:
    url = get_settings().database_url
    if not url:
        pytest.skip("Sin DATABASE_URL: test de base de datos omitido.")
    conn = await psycopg.AsyncConnection.connect(url, row_factory=dict_row, prepare_threshold=None)
    # Abre la transacción externa: todo lo de adentro son savepoints y se revierte al final.
    await conn.execute("select 1")

    @asynccontextmanager
    async def _transaccion_de_prueba() -> AsyncIterator[Conn]:
        async with conn.transaction():
            yield conn

    monkeypatch.setattr(db, "transaction", _transaccion_de_prueba)
    try:
        yield conn
    finally:
        await conn.rollback()
        await conn.close()


@pytest.fixture
def crear_usuario(db_conn: Conn) -> CrearUsuario:
    """Inserta en auth.users (el trigger crea el perfil) y fija rol y estado."""

    async def _crear(
        *, rol: str = "TRABAJADOR", activo: bool = True, nombre: str = "Prueba"
    ) -> UUID:
        uid = uuid4()
        await db_conn.execute(
            "insert into auth.users (id, email, raw_user_meta_data) "
            "values (%(id)s, %(correo)s, jsonb_build_object('nombre', %(nombre)s::text))",
            {"id": uid, "correo": f"{uid}@prueba.test", "nombre": nombre},
        )
        await db_conn.execute(
            "update public.perfiles set rol = %(rol)s, activo = %(activo)s where id = %(id)s",
            {"id": uid, "rol": rol, "activo": activo},
        )
        return uid

    return _crear
