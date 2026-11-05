"""Entrega (BR-025) y pagos con comprobante (BR-026)."""

from decimal import Decimal
from uuid import UUID

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario
from tests.features.inventario.conftest import CrearItem, contar, stock_de
from tests.features.pedidos.conftest import CrearCliente, mover_comanda, pedido_confirmado, post


async def _lista(
    client: AsyncClient, token: str, items: dict[UUID, str], cliente: UUID
) -> dict[str, object]:
    conf = await pedido_confirmado(client, token, items, cliente)
    for estado in ("EN_ALISTAMIENTO", "LISTA"):
        await mover_comanda(client, token, conf["comanda"]["id"], estado)  # type: ignore[index]
    return conf


async def _comanda(conn: Conn, pedido: object) -> str:
    cur = await conn.execute("select estado from public.comandas where pedido_id = %s", (pedido,))
    fila = await cur.fetchone()
    assert fila is not None
    return str(fila["estado"])


async def test_br025_entrega_total_descuenta_fisico_y_reservado_y_crea_la_venta(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="20")
    pedido = (await _lista(client, token, {producto: "8"}, await crear_cliente()))["pedido"]
    res = await post(client, token, f"/pedidos/{pedido['id']}/entrega")  # type: ignore[index]
    assert res.status_code == 200, res.text
    cuerpo = res.json()
    assert cuerpo["pedido"]["estado"] == "ENTREGADO"
    assert cuerpo["pedido"]["items"][0]["cantidad_entregada"] == 8
    assert (cuerpo["venta"]["total"], cuerpo["venta"]["items"][0]["cantidad"]) == (8, 8)
    assert await stock_de(db_conn, "productos", producto) == {
        "stock_actual": 12,
        "stock_reservado": 0,
    }
    assert await _comanda(db_conn, pedido["id"]) == "ENTREGADA"  # type: ignore[index]
    sql = (
        "select count(*) from public.movimientos_inventario "
        "where producto_id = %s and tipo = 'SALIDA' and origen = 'ENTREGA'"
    )
    assert await contar(db_conn, sql, producto) == 1


async def test_br025_entrega_parcial_y_luego_el_resto(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="20")
    pedido = (await _lista(client, token, {producto: "10"}, await crear_cliente()))["pedido"]
    ruta = f"/pedidos/{pedido['id']}/entrega"  # type: ignore[index]
    parcial = {"items": [{"producto_id": str(producto), "cantidad": "4"}]}
    primera = (await post(client, token, ruta, parcial)).json()
    assert primera["pedido"]["estado"] == "CONFIRMADO"
    assert await _comanda(db_conn, pedido["id"]) == "LISTA"  # type: ignore[index]
    assert await stock_de(db_conn, "productos", producto) == {
        "stock_actual": 16,
        "stock_reservado": 6,
    }
    segunda = (await post(client, token, ruta)).json()
    assert segunda["pedido"]["estado"] == "ENTREGADO"
    assert segunda["venta"]["id"] == primera["venta"]["id"]  # una venta por pedido
    assert (segunda["venta"]["total"], segunda["venta"]["items"][0]["cantidad"]) == (10, 10)
    assert await stock_de(db_conn, "productos", producto) == {
        "stock_actual": 10,
        "stock_reservado": 0,
    }


async def test_br025_entregar_sin_comanda_lista_responde_400(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="20")
    conf = await pedido_confirmado(client, token, {producto: "5"}, await crear_cliente())
    res = await post(client, token, f"/pedidos/{conf['pedido']['id']}/entrega")  # type: ignore[index]
    assert res.status_code == 400
    assert "debe estar Lista" in res.json()["error"]["mensaje"]
    assert (await stock_de(db_conn, "productos", producto))["stock_actual"] == 20


async def test_br026_pago_baja_el_saldo_y_emite_comprobante(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="20")  # precio 1
    pedido = (await pedido_confirmado(client, token, {producto: "10"}, await crear_cliente()))[
        "pedido"
    ]
    ruta = f"/pedidos/{pedido['id']}/pagos"  # type: ignore[index]
    primero = (await post(client, token, ruta, {"monto": "4.50", "medio": "YAPE"})).json()
    assert primero["saldo"] == 5.5
    segundo = await post(client, token, ruta, {"monto": "5.50", "medio": "EFECTIVO"})
    assert segundo.status_code == 201, segundo.text
    cuerpo = segundo.json()
    comprobante = cuerpo["comprobante"]
    assert cuerpo["saldo"] == 0
    assert comprobante["numero"].startswith("CMP-")
    assert comprobante["numero"] != primero["comprobante"]["numero"]
    assert (comprobante["total"], comprobante["saldo"], len(comprobante["pagos"])) == (10, 0, 2)
    assert comprobante["leyenda"] == (
        "Comprobante interno. No reemplaza la boleta ni la factura electrónica."
    )
    reimpreso = await client.get(
        f"/api/v1/pedidos/{pedido['id']}/comprobantes/{primero['pago']['id']}",  # type: ignore[index]
        headers={"Authorization": f"Bearer {token}"},
    )
    assert reimpreso.json()["saldo"] == 5.5  # el saldo de ese momento


async def test_br026_pago_mayor_al_saldo_responde_400(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="20")
    pedido = (await pedido_confirmado(client, token, {producto: "3"}, await crear_cliente()))[
        "pedido"
    ]
    res = await post(
        client,
        token,
        f"/pedidos/{pedido['id']}/pagos",
        {"monto": "3.01", "medio": "PLIN"},  # type: ignore[index]
    )
    assert res.status_code == 400
    assert "supera el saldo" in res.json()["error"]["mensaje"]
    cur = await db_conn.execute(
        "select saldo from public.pedidos where id = %s",
        (pedido["id"],),  # type: ignore[index]
    )
    fila = await cur.fetchone()
    assert fila is not None and fila["saldo"] == Decimal("3.00")


async def test_br025_entrega_sin_cuerpo_entrega_todo(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="5")
    pedido = (await _lista(client, token, {producto: "2"}, await crear_cliente()))["pedido"]
    res = await client.post(
        f"/api/v1/pedidos/{pedido['id']}/entrega",  # type: ignore[index]
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 200, res.text
    assert res.json()["pedido"]["estado"] == "ENTREGADO"
