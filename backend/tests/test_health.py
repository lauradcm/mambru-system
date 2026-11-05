from collections.abc import AsyncIterator

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    # ASGITransport no ejecuta el lifespan: estos tests no necesitan base de datos.
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c


async def test_health_responde_ok(client: AsyncClient) -> None:
    res = await client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.json() == {"ok": True}


async def test_ruta_inexistente_usa_formato_de_error_estandar(client: AsyncClient) -> None:
    res = await client.get("/api/v1/no-existe")
    assert res.status_code == 404
    assert res.json() == {"error": {"codigo": "NO_ENCONTRADO", "mensaje": "El recurso no existe."}}
