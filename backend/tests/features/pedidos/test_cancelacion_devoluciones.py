"""Cancelación (BR-027) y devoluciones (BR-028)."""

from uuid import UUID

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario
from tests.features.inventario.conftest import CrearItem, contar, stock_de
from tests.features.pedidos.conftest import CrearCliente, mover_comanda, pedido_confirmado, post


async def _entregado(
    client: AsyncClient, token: str, producto: UUID, cliente: UUID, cantidad: str = "10"
) -> str:
    conf = await pedido_confirmado(client, token, {producto: cantidad}, cliente)
    for estado in ("EN_ALISTAMIENTO", "LISTA"):
        await mover_comanda(client, token, conf["comanda"]["id"], estado)  # type: ignore[index]
    pedido = str(conf["pedido"]["id"])  # type: ignore[index]
    assert (await post(client, token, f"/pedidos/{pedido}/entrega")).status_code == 200
    return pedido


async def test_br027_cancelar_confirmado_libera_la_reserva(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="10")
    conf = await pedido_confirmado(client, token, {producto: "6"}, await crear_cliente())
    assert (await stock_de(db_conn, "productos", producto))["stock_reservado"] == 6
    pedido = conf["pedido"]["id"]  # type: ignore[index]
    sin_motivo = await post(client, token, f"/pedidos/{pedido}/cancelar", {"motivo": " "})
    assert sin_motivo.status_code == 422
    res = await post(
        client, token, f"/pedidos/{pedido}/cancelar", {"motivo": "El cliente desistió"}
    )
    assert res.status_code == 200, res.text
    assert (res.json()["estado"], res.json()["motivo_cancelacion"]) == (
        "CANCELADO",
        "El cliente desistió",
    )
    assert (await stock_de(db_conn, "productos", producto))["stock_reservado"] == 0
    cur = await db_conn.execute(
        "select estado from public.comandas where pedido_id = %s", (pedido,)
    )
    assert await cur.fetchone() == {"estado": "CANCELADA"}


async def test_br027_cancelar_entregado_responde_400(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    pedido = await _entregado(
        client, token, await crear_producto(stock="10"), await crear_cliente()
    )
    res = await post(client, token, f"/pedidos/{pedido}/cancelar", {"motivo": "Tarde"})
    assert res.status_code == 400
    assert res.json()["error"]["codigo"] == "TRANSICION_INVALIDA"


async def test_br028_devolucion_con_reingreso_sube_el_stock(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="10")
    pedido = await _entregado(client, token, producto, await crear_cliente())
    assert (await stock_de(db_conn, "productos", producto))["stock_actual"] == 0
    cuerpo = {
        "motivo": "Sobraron",
        "items": [{"producto_id": str(producto), "cantidad": "3", "destino": "REINGRESO"}],
    }
    res = await post(client, token, f"/pedidos/{pedido}/devoluciones", cuerpo)
    assert res.status_code == 201, res.text
    assert (await stock_de(db_conn, "productos", producto))["stock_actual"] == 3
    sql = (
        "select count(*) from public.movimientos_inventario "
        "where producto_id = %s and tipo = 'ENTRADA' and origen = 'DEVOLUCION'"
    )
    assert await contar(db_conn, sql, producto) == 1


async def test_br028_devolucion_como_merma_no_cambia_el_stock(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="10")
    pedido = await _entregado(client, token, producto, await crear_cliente())
    cuerpo = {
        "motivo": "Llegaron mojadas",
        "items": [{"producto_id": str(producto), "cantidad": "2", "destino": "MERMA"}],
    }
    res = await post(client, token, f"/pedidos/{pedido}/devoluciones", cuerpo)
    assert res.status_code == 201, res.text
    assert (await stock_de(db_conn, "productos", producto))["stock_actual"] == 0
    cur = await db_conn.execute(
        "select cantidad, causa from public.mermas where producto_id = %s", (producto,)
    )
    merma = await cur.fetchone()
    assert merma is not None and merma["cantidad"] == 2
    assert "Llegaron mojadas" in merma["causa"]


async def test_br028_devolucion_mayor_a_lo_entregado_responde_400(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="10")
    pedido = await _entregado(client, token, producto, await crear_cliente(), "5")
    ruta = f"/pedidos/{pedido}/devoluciones"

    def cuerpo(n: str) -> dict[str, object]:
        return {
            "motivo": "x",
            "items": [{"producto_id": str(producto), "cantidad": n, "destino": "REINGRESO"}],
        }

    assert (await post(client, token, ruta, cuerpo("6"))).status_code == 400
    assert (await post(client, token, ruta, cuerpo("4"))).status_code == 201
    res = await post(client, token, ruta, cuerpo("2"))  # ya se devolvieron 4 de 5
    assert res.status_code == 400
    assert "como máximo 1" in res.json()["error"]["mensaje"]
