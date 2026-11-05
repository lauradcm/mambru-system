"""POST /pedidos y PUT /pedidos/{id}: precios y total del servidor; solo BORRADOR se edita."""

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import CrearItem
from tests.features.pedidos.conftest import CrearCliente, crear_pedido, cuerpo_pedido


async def test_crear_borrador_con_precio_y_total_del_servidor(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    trabajador = await crear_usuario()
    producto = await crear_producto(stock="10")  # precio_venta 1 en el fixture
    await db_conn.execute(
        "update public.productos set precio_venta = 1.25 where id = %s", (producto,)
    )
    cuerpo = cuerpo_pedido({producto: "3"})
    cuerpo["total"] = 999  # se ignora
    cuerpo["items"][0]["precio_unitario"] = 0  # type: ignore[index]
    res = await client.post("/api/v1/pedidos", headers=auth(crear_token(trabajador)), json=cuerpo)
    assert res.status_code == 201, res.text
    pedido = res.json()
    assert (pedido["estado"], pedido["total"], pedido["saldo"]) == ("BORRADOR", 3.75, 3.75)
    assert pedido["items"][0]["precio_unitario"] == 1.25
    assert pedido["codigo"].startswith("PED-")
    assert pedido["creado_por"] == str(trabajador)


async def test_inmediata_no_guarda_fecha(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    token = crear_token(await crear_usuario())
    pedido = await crear_pedido(
        client, token, {await crear_producto(): "1"}, tipo="INMEDIATA", fecha="2030-01-01"
    )
    assert pedido["fecha_entrega"] is None


async def test_editar_borrador_recalcula(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    a, b = await crear_producto(), await crear_producto()
    pedido = await crear_pedido(client, token, {a: "1"})
    cliente = await crear_cliente()
    nuevo = cuerpo_pedido({a: "2", b: "3"}, cliente=cliente, tipo="PROGRAMADA", fecha="2030-01-02")
    res = await client.put(f"/api/v1/pedidos/{pedido['id']}", headers=auth(token), json=nuevo)
    assert res.status_code == 200, res.text
    editado = res.json()
    assert (editado["total"], len(editado["items"]), editado["cliente_id"]) == (5, 2, str(cliente))
    assert editado["fecha_entrega"] == "2030-01-02"


async def test_br024_solo_un_borrador_se_edita(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto()
    pedido = await crear_pedido(client, token, {producto: "1"}, cliente=await crear_cliente())
    await db_conn.execute(
        "update public.pedidos set estado = 'CONFIRMADO' where id = %s", (pedido["id"],)
    )
    res = await client.put(
        f"/api/v1/pedidos/{pedido['id']}", headers=auth(token), json=cuerpo_pedido({producto: "2"})
    )
    assert res.status_code == 400
    assert res.json()["error"]["codigo"] == "TRANSICION_INVALIDA"


async def test_producto_repetido_responde_422(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    producto = await crear_producto()
    cuerpo = cuerpo_pedido({producto: "1"})
    cuerpo["items"] = cuerpo["items"] * 2  # type: ignore[operator]
    res = await client.post(
        "/api/v1/pedidos", headers=auth(crear_token(await crear_usuario())), json=cuerpo
    )
    assert res.status_code == 422
