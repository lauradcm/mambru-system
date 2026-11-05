"""Integración con Supabase real: login del Administrador del seed y JWKS real."""

import httpx
import pytest
from httpx import AsyncClient

from app.core.config import get_settings
from app.core.security import get_verificador
from app.main import app
from tests.conftest import Conn, auth


@pytest.fixture
async def token_admin_real() -> str:
    settings = get_settings()
    if not (settings.supabase_url and settings.supabase_secret_key.get_secret_value()):
        pytest.skip("Sin SUPABASE_URL o SUPABASE_SECRET_KEY: integración omitida.")
    async with httpx.AsyncClient(base_url=f"{settings.supabase_url}/auth/v1") as c:
        res = await c.post(
            "/token",
            params={"grant_type": "password"},
            headers={"apikey": settings.supabase_secret_key.get_secret_value()},
            json={"email": "admin@mambru.test", "password": "Mambru2026!"},
        )
    res.raise_for_status()
    return res.json()["access_token"]


async def test_me_con_token_real_de_supabase(
    client: AsyncClient, db_conn: Conn, token_admin_real: str
) -> None:
    app.dependency_overrides.pop(get_verificador, None)  # usa el JWKS real del proyecto
    res = await client.get("/api/v1/me", headers=auth(token_admin_real))
    assert res.status_code == 200
    assert res.json()["correo"] == "admin@mambru.test"
    assert res.json()["rol"] == "ADMINISTRADOR"
