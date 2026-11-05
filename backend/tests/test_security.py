"""BR-003 / RNF-01: tokens inválidos → 401 sin tocar la base de datos (corren en la CI)."""

from uuid import uuid4

from httpx import AsyncClient

from tests.conftest import CrearToken, auth


async def test_me_sin_token_responde_401(client: AsyncClient) -> None:
    res = await client.get("/api/v1/me")
    assert res.status_code == 401
    assert res.json()["error"]["codigo"] == "NO_AUTENTICADO"


async def test_me_con_token_alterado_responde_401(
    client: AsyncClient, crear_token: CrearToken
) -> None:
    token = crear_token(uuid4())
    cabecera, payload, firma = token.split(".")
    alterado = f"{cabecera}.{payload}.{firma[:-4]}AAAA"
    res = await client.get("/api/v1/me", headers=auth(alterado))
    assert res.status_code == 401


async def test_me_con_token_vencido_responde_401(
    client: AsyncClient, crear_token: CrearToken
) -> None:
    res = await client.get("/api/v1/me", headers=auth(crear_token(uuid4(), vence_en=-60)))
    assert res.status_code == 401


async def test_me_con_audiencia_incorrecta_responde_401(
    client: AsyncClient, crear_token: CrearToken
) -> None:
    res = await client.get("/api/v1/me", headers=auth(crear_token(uuid4(), aud="anon")))
    assert res.status_code == 401


async def test_me_con_token_hs256_responde_401(client: AsyncClient) -> None:
    import jwt

    token = jwt.encode({"sub": str(uuid4()), "aud": "authenticated"}, "s" * 32, algorithm="HS256")
    res = await client.get("/api/v1/me", headers=auth(token))
    assert res.status_code == 401
