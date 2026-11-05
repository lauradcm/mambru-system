"""POST /mermas: BR-017 (descuenta stock y exige causa)."""

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import CrearItem, contar, stock_de

RUTA = "/api/v1/mermas"


async def test_br017_merma_descuenta_stock_y_guarda_la_causa(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    trabajador = await crear_usuario()
    producto = await crear_producto(stock="20")
    cuerpo = {"tipo_item": "PRODUCTO", "item_id": str(producto), "cantidad": "3", "causa": "Rotas"}
    res = await client.post(RUTA, headers=auth(crear_token(trabajador)), json=cuerpo)
    assert res.status_code == 201, res.text
    merma = res.json()
    assert (merma["stock_resultante"], merma["causa"], merma["lote_id"]) == (17, "Rotas", None)
    assert (await stock_de(db_conn, "productos", producto))["stock_actual"] == 17
    cur = await db_conn.execute(
        "select origen, origen_id::text, motivo from public.movimientos_inventario "
        "where producto_id = %s",
        (producto,),
    )
    assert await cur.fetchall() == [
        {"origen": "MERMA", "origen_id": merma["id"], "motivo": "Rotas"}
    ]


async def test_br017_merma_sin_causa_se_rechaza(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_material: CrearItem,
) -> None:
    token = auth(crear_token(await crear_usuario()))
    material = await crear_material(stock="10")
    base = {"tipo_item": "MATERIAL", "item_id": str(material), "cantidad": "1"}
    for cuerpo in (base, {**base, "causa": "   "}):
        res = await client.post(RUTA, headers=token, json=cuerpo)
        assert res.status_code == 422
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 10
    sql = "select count(*) from public.mermas where material_id = %s"
    assert await contar(db_conn, sql, material) == 0


async def test_br009_merma_mayor_al_stock_responde_409(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_material: CrearItem,
) -> None:
    material = await crear_material(stock="2")
    cuerpo = {"tipo_item": "MATERIAL", "item_id": str(material), "cantidad": "3", "causa": "x"}
    res = await client.post(RUTA, headers=auth(crear_token(await crear_usuario())), json=cuerpo)
    assert res.status_code == 409
    sql = "select count(*) from public.mermas where material_id = %s"
    assert await contar(db_conn, sql, material) == 0
