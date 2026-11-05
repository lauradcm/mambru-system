"""Integración con Supabase real: login del Administrador del seed y JWKS real."""

from httpx import AsyncClient

from app.core.security import get_verificador
from app.main import app
from tests.conftest import Conn, auth


async def test_me_con_token_real_de_supabase(
    client: AsyncClient, db_conn: Conn, token_admin_real: str
) -> None:
    app.dependency_overrides.pop(get_verificador, None)  # usa el JWKS real del proyecto
    res = await client.get("/api/v1/me", headers=auth(token_admin_real))
    assert res.status_code == 200
    assert res.json()["correo"] == "admin@mambru.test"
    assert res.json()["rol"] == "ADMINISTRADOR"
