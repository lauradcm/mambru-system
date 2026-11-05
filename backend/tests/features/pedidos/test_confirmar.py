"""POST /pedidos/{id}/confirmar: BR-022 (reserva atómica), BR-023 (prioridad), BR-024."""

from datetime import date

from httpx import AsyncClient

from app.features.pedidos.confirmacion import prioridad
from tests.conftest import Conn, CrearToken, CrearUsuario
from tests.features.inventario.conftest import CrearItem, stock_de
from tests.features.pedidos.conftest import CrearCliente, crear_pedido, post


async def test_br022_confirmar_con_stock_completo_queda_pendiente(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    usuario = await crear_usuario()
    token = crear_token(usuario)
    producto = await crear_producto(stock="10", reservado="2")
    pedido = await crear_pedido(client, token, {producto: "8"}, cliente=await crear_cliente())
    res = await post(client, token, f"/pedidos/{pedido['id']}/confirmar")
    assert res.status_code == 200, res.text
    cuerpo = res.json()
    assert cuerpo["pedido"]["estado"] == "CONFIRMADO"
    assert cuerpo["pedido"]["items"][0]["cantidad_reservada"] == 8
    assert (cuerpo["comanda"]["estado"], cuerpo["comanda"]["prioridad"]) == ("PENDIENTE", 0)
    assert cuerpo["faltantes"] == []
    assert (await stock_de(db_conn, "productos", producto))["stock_reservado"] == 10
    cur = await db_conn.execute(
        "select estado, creado_por from public.comanda_historial where comanda_id = %s",
        (cuerpo["comanda"]["id"],),
    )
    assert await cur.fetchall() == [{"estado": "PENDIENTE", "creado_por": usuario}]


async def test_br022_confirmar_con_faltantes_reserva_lo_disponible(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    hay, falta = await crear_producto(stock="50"), await crear_producto(stock="20", reservado="5")
    pedido = await crear_pedido(
        client, token, {hay: "10", falta: "40"}, cliente=await crear_cliente()
    )
    cuerpo = (await post(client, token, f"/pedidos/{pedido['id']}/confirmar")).json()
    assert cuerpo["comanda"]["estado"] == "REQUIERE_PRODUCCION"
    assert [(f["producto_id"], f["cantidad"]) for f in cuerpo["faltantes"]] == [(str(falta), 25)]
    reservadas = {i["producto_id"]: i["cantidad_reservada"] for i in cuerpo["pedido"]["items"]}
    assert reservadas == {str(hay): 10, str(falta): 15}
    assert (await stock_de(db_conn, "productos", falta))["stock_reservado"] == 20


async def test_confirmar_exige_cliente_y_fecha_si_es_programada(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="5")
    sin_cliente = await crear_pedido(client, token, {producto: "1"})
    sin_fecha = await crear_pedido(
        client, token, {producto: "1"}, cliente=await crear_cliente(), tipo="PROGRAMADA"
    )
    for pedido, texto in ((sin_cliente, "elige un cliente"), (sin_fecha, "necesita fecha")):
        res = await post(client, token, f"/pedidos/{pedido['id']}/confirmar")
        assert res.status_code == 400
        assert texto in res.json()["error"]["mensaje"]


async def test_br024_confirmar_dos_veces_es_transicion_invalida(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    pedido = await crear_pedido(
        client, token, {await crear_producto(stock="5"): "1"}, cliente=await crear_cliente()
    )
    await post(client, token, f"/pedidos/{pedido['id']}/confirmar")
    res = await post(client, token, f"/pedidos/{pedido['id']}/confirmar")
    assert res.status_code == 400
    assert res.json()["error"]["codigo"] == "TRANSICION_INVALIDA"


def test_br023_inmediata_antes_que_programada() -> None:
    hoy, manana = prioridad("INMEDIATA", None), prioridad("PROGRAMADA", date(2026, 11, 6))
    pasado = prioridad("PROGRAMADA", date(2026, 11, 7))
    assert hoy < manana < pasado
    assert manana == 20261106


async def test_br023_prioridad_de_la_comanda_programada(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    pedido = await crear_pedido(
        client,
        token,
        {await crear_producto(stock="5"): "1"},
        cliente=await crear_cliente(),
        tipo="PROGRAMADA",
        fecha="2030-03-15",
    )
    cuerpo = (await post(client, token, f"/pedidos/{pedido['id']}/confirmar")).json()
    assert cuerpo["comanda"]["prioridad"] == 20300315
