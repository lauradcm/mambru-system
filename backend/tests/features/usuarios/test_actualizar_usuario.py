"""BR-005: solo el Administrador cambia rol o estado, y nunca se desactiva a sí mismo."""

from uuid import uuid4

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth


async def test_br005_trabajador_en_patch_usuarios_responde_403(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    otro = await crear_usuario(activo=False)
    res = await client.patch(
        f"/api/v1/usuarios/{otro}", headers=auth(crear_token(trabajador)), json={"activo": True}
    )
    assert res.status_code == 403
    assert res.json()["error"]["codigo"] == "SIN_PERMISO"


async def test_br005_administrador_activa_usuario(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    pendiente = await crear_usuario(activo=False)
    res = await client.patch(
        f"/api/v1/usuarios/{pendiente}", headers=auth(crear_token(admin)), json={"activo": True}
    )
    assert res.status_code == 200
    assert res.json()["activo"] is True
    assert res.json()["rol"] == "TRABAJADOR"


async def test_br005_administrador_cambia_rol(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    otro = await crear_usuario()
    res = await client.patch(
        f"/api/v1/usuarios/{otro}", headers=auth(crear_token(admin)), json={"rol": "ADMINISTRADOR"}
    )
    assert res.status_code == 200
    assert res.json()["rol"] == "ADMINISTRADOR"


async def test_br005_administrador_no_puede_desactivarse(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    for cambio in ({"activo": False}, {"rol": "TRABAJADOR"}):
        res = await client.patch(
            f"/api/v1/usuarios/{admin}", headers=auth(crear_token(admin)), json=cambio
        )
        assert res.status_code == 400
        assert res.json()["error"]["codigo"] == "REGLA_NEGOCIO"


async def test_patch_usuario_inexistente_responde_404(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    res = await client.patch(
        f"/api/v1/usuarios/{uuid4()}", headers=auth(crear_token(admin)), json={"activo": True}
    )
    assert res.status_code == 404


async def test_patch_sin_cambios_responde_422(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    res = await client.patch(
        f"/api/v1/usuarios/{uuid4()}", headers=auth(crear_token(admin)), json={}
    )
    assert res.status_code == 422
    assert res.json()["error"]["codigo"] == "VALIDACION"
