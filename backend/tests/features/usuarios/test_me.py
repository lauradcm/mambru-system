from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth


async def test_me_con_token_valido_devuelve_perfil(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    uid = await crear_usuario(rol="TRABAJADOR", nombre="Ana Prueba")
    res = await client.get("/api/v1/me", headers=auth(crear_token(uid)))
    assert res.status_code == 200
    assert res.json() == {
        "id": str(uid),
        "nombre": "Ana Prueba",
        "correo": f"{uid}@prueba.test",
        "rol": "TRABAJADOR",
        "activo": True,
    }


async def test_br003_me_con_perfil_inactivo_responde_403(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    uid = await crear_usuario(activo=False)
    res = await client.get("/api/v1/me", headers=auth(crear_token(uid)))
    assert res.status_code == 403
    assert res.json()["error"] == {
        "codigo": "SIN_PERMISO",
        "mensaje": "Tu cuenta está pendiente de aprobación.",
    }
