"""POST /inventario/movimientos: BR-009, BR-010, permisos (Q-05)."""

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import CrearItem, contar, stock_de

RUTA = "/api/v1/inventario/movimientos"


def _cuerpo(item: object, tipo: str, cantidad: str, motivo: str | None = None) -> dict[str, object]:
    return {
        "tipo_item": "MATERIAL",
        "item_id": str(item),
        "tipo": tipo,
        "cantidad": cantidad,
        "motivo": motivo,
    }


async def test_trabajador_registra_una_entrada(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_material: CrearItem,
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    material = await crear_material(stock="10")
    res = await client.post(
        RUTA, headers=auth(crear_token(trabajador)), json=_cuerpo(material, "ENTRADA", "2.5")
    )
    assert res.status_code == 201, res.text
    cuerpo = res.json()
    assert cuerpo["stock_resultante"] == 12.5
    assert cuerpo["origen"] == "AJUSTE"
    assert cuerpo["creado_por"] == str(trabajador)


async def test_br009_salida_sin_stock_responde_409(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_material: CrearItem,
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    material = await crear_material(stock="3")
    res = await client.post(
        RUTA, headers=auth(crear_token(trabajador)), json=_cuerpo(material, "SALIDA", "4")
    )
    assert res.status_code == 409
    error = res.json()["error"]
    assert error["codigo"] == "STOCK_INSUFICIENTE"
    assert error["detalle"]["disponible"] == 3
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 3
    sql = "select count(*) from public.movimientos_inventario where material_id = %s"
    assert await contar(db_conn, sql, material) == 0


async def test_br010_ajuste_sin_motivo_responde_400(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_material: CrearItem,
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    material = await crear_material(stock="10")
    res = await client.post(
        RUTA, headers=auth(crear_token(trabajador)), json=_cuerpo(material, "AJUSTE", "8", " ")
    )
    assert res.status_code == 400
    assert res.json()["error"]["codigo"] == "REGLA_NEGOCIO"


async def test_q05_trabajador_puede_ajustar_con_motivo(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_material: CrearItem,
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    material = await crear_material(stock="10")
    res = await client.post(
        RUTA,
        headers=auth(crear_token(trabajador)),
        json=_cuerpo(material, "AJUSTE", "8", "Conteo físico"),
    )
    assert res.status_code == 201
    assert res.json()["cantidad"] == 2


async def test_sin_token_responde_401(client: AsyncClient) -> None:
    res = await client.post(RUTA, json=_cuerpo("x", "ENTRADA", "1"))
    assert res.status_code == 401


async def test_br003_trabajador_inactivo_responde_403(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_material: CrearItem,
) -> None:
    inactivo = await crear_usuario(activo=False)
    material = await crear_material(stock="10")
    res = await client.post(
        RUTA, headers=auth(crear_token(inactivo)), json=_cuerpo(material, "ENTRADA", "1")
    )
    assert res.status_code == 403
    assert res.json()["error"]["codigo"] == "SIN_PERMISO"


async def test_cantidad_negativa_o_tipo_invalido_responde_422(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_material: CrearItem,
) -> None:
    trabajador = await crear_usuario()
    material = await crear_material(stock="10")
    for cuerpo in (_cuerpo(material, "ENTRADA", "-1"), _cuerpo(material, "BORRAR", "1")):
        res = await client.post(RUTA, headers=auth(crear_token(trabajador)), json=cuerpo)
        assert res.status_code == 422
        assert res.json()["error"]["codigo"] == "VALIDACION"
