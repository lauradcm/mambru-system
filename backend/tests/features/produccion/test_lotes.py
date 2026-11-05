"""POST /lotes: BR-014 (materiales esperados, faltantes sin bloquear) y BR-018 (diseño)."""

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import contar
from tests.features.produccion.conftest import CrearProducto, crear_lote_api

RUTA = "/api/v1/lotes"


async def test_br014_lote_de_100_con_receta_de_2_hojas_espera_200(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    trabajador = await crear_usuario()
    producto, mats = await producto_con_receta({"Hojas": ("2", "500"), "Cola": ("0.015", "1")})
    lote = await crear_lote_api(client, crear_token(trabajador), producto, "100")

    assert str(lote["numero"]).startswith("LOT-")
    assert lote["estado"] == "EN_PROCESO"
    assert lote["creado_por"] == str(trabajador)
    esperados = {m["nombre"]: m for m in lote["materiales"]}
    assert esperados["Hojas"]["cantidad_esperada"] == 200
    assert esperados["Hojas"]["cantidad_real"] is None
    assert esperados["Cola"]["cantidad_esperada"] == 1.5
    # Faltan 0.5 de cola: se informa, pero el lote se crea igual y no se toca el stock.
    assert lote["faltantes"] == [
        {
            "material_id": str(mats["Cola"]),
            "nombre": "Cola",
            "unidad": "pliego",
            "necesario": 1.5,
            "disponible": 1,
            "faltante": 0.5,
        }
    ]
    sql = "select count(*) from public.movimientos_inventario where material_id = %s"
    assert await contar(db_conn, sql, mats["Hojas"]) == 0


async def test_br014_producto_sin_receta_responde_400(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    trabajador = await crear_usuario()
    producto, _ = await producto_con_receta({})
    res = await client.post(
        RUTA,
        headers=auth(crear_token(trabajador)),
        json={"producto_id": str(producto), "cantidad_planificada": "10", "origen": "STOCK"},
    )
    assert res.status_code == 400
    assert "no tiene receta" in res.json()["error"]["mensaje"]


async def test_origen_pedido_sin_pedido_id_se_rechaza(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    trabajador = await crear_usuario()
    producto, _ = await producto_con_receta({"Hojas": ("2", "500")})
    base = {"producto_id": str(producto), "cantidad_planificada": "10"}
    sin_pedido = {**base, "origen": "PEDIDO"}
    stock_con_pedido = {**base, "origen": "STOCK", "pedido_id": str(producto)}
    for cuerpo in (sin_pedido, stock_con_pedido):
        res = await client.post(RUTA, headers=auth(crear_token(trabajador)), json=cuerpo)
        assert res.status_code == 422, cuerpo


async def test_br018_alerta_de_renovacion_en_el_segundo_lote_impreso(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    token = crear_token(await crear_usuario())
    producto, _ = await producto_con_receta({"Tinta": ("0.01", "50")}, impreso=True)
    sql = (
        "select count(*) from public.alertas "
        "where tipo = 'RENOVACION_DISENO' and ref_id = %s and not leida"
    )

    primero = await crear_lote_api(client, token, producto, "10")
    assert primero["alerta_renovacion"] is False
    assert await contar(db_conn, sql, producto) == 0

    segundo = await crear_lote_api(client, token, producto, "10")
    assert segundo["alerta_renovacion"] is True
    assert await contar(db_conn, sql, producto) == 1

    # Un tercero no duplica la alerta mientras siga sin leer.
    tercero = await crear_lote_api(client, token, producto, "10")
    assert tercero["alerta_renovacion"] is False
    assert await contar(db_conn, sql, producto) == 1
    cur = await db_conn.execute(
        "select lotes_desde_cambio_diseno from public.productos where id = %s", (producto,)
    )
    fila = await cur.fetchone()
    assert fila is not None and fila["lotes_desde_cambio_diseno"] == 3


async def test_br018_producto_no_impreso_no_cuenta_lotes(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    token = crear_token(await crear_usuario())
    producto, _ = await producto_con_receta({"Kraft": ("1", "50")})
    for _ in range(2):
        assert (await crear_lote_api(client, token, producto, "1"))["alerta_renovacion"] is False
    cur = await db_conn.execute(
        "select lotes_desde_cambio_diseno from public.productos where id = %s", (producto,)
    )
    fila = await cur.fetchone()
    assert fila is not None and fila["lotes_desde_cambio_diseno"] == 0
