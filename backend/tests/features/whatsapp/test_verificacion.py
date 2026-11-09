"""GET /webhook/whatsapp: Meta verifica la URL de callback con el token acordado."""

from httpx import AsyncClient
from pydantic import SecretStr

from app.core.config import Settings
from tests.features.whatsapp.conftest import RUTA, TOKEN


def params(token: str = TOKEN, modo: str = "subscribe") -> dict[str, str]:
    return {"hub.mode": modo, "hub.verify_token": token, "hub.challenge": "1158201444"}


async def test_token_correcto_devuelve_el_challenge(client: AsyncClient) -> None:
    res = await client.get(RUTA, params=params())
    assert res.status_code == 200
    assert res.text == "1158201444"
    assert res.headers["content-type"].startswith("text/plain")


async def test_token_incorrecto_403(client: AsyncClient) -> None:
    res = await client.get(RUTA, params=params(token="otro"))
    assert res.status_code == 403


async def test_modo_distinto_403(client: AsyncClient) -> None:
    assert (await client.get(RUTA, params=params(modo="unsubscribe"))).status_code == 403


async def test_rnf10_sin_token_configurado_nadie_se_suscribe(
    client: AsyncClient, config_whatsapp: Settings
) -> None:
    config_whatsapp.whatsapp_verify_token = SecretStr("")
    assert (await client.get(RUTA, params=params(token=""))).status_code == 403
