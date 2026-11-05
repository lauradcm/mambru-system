"""POST /comandas/{id}/estado (BR-024) y lote de origen PEDIDO que completa la reserva (BR-016)."""

from decimal import Decimal

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import CrearItem, insertar_material, stock_de
from tests.features.pedidos.conftest import (
    CrearCliente,
    mover_comanda,
    pedido_confirmado,
    post,
)


async def test_br024_alistar_y_marcar_lista_con_historial(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    conf = await pedido_confirmado(
        client, token, {await crear_producto(stock="5"): "2"}, await crear_cliente()
    )
    comanda = conf["comanda"]["id"]  # type: ignore[index]
    for estado in ("EN_ALISTAMIENTO", "LISTA"):
        res = await mover_comanda(client, token, comanda, estado)
        assert res.status_code == 200, res.text
        assert res.json()["estado"] == estado
    cur = await db_conn.execute(
        "select estado from public.comanda_historial where comanda_id = %s order by id", (comanda,)
    )
    assert [f["estado"] for f in await cur.fetchall()] == ["PENDIENTE", "EN_ALISTAMIENTO", "LISTA"]


async def test_br024_comanda_no_salta_estados(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    conf = await pedido_confirmado(
        client, token, {await crear_producto(stock="5"): "2"}, await crear_cliente()
    )
    comanda = conf["comanda"]["id"]  # type: ignore[index]
    for estado in ("LISTA", "ENTREGADA", "CANCELADA"):
        res = await mover_comanda(client, token, comanda, estado)
        assert res.status_code == 400, estado
        assert res.json()["error"]["codigo"] == "TRANSICION_INVALIDA"


async def test_requiere_produccion_no_se_alista_si_sigue_faltando(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="3")
    conf = await pedido_confirmado(client, token, {producto: "10"}, await crear_cliente())
    comanda = conf["comanda"]["id"]  # type: ignore[index]
    res = await mover_comanda(client, token, comanda, "EN_ALISTAMIENTO")
    assert res.status_code == 400
    assert "Aún falta stock" in res.json()["error"]["mensaje"]
    # Llega stock por otra vía (p. ej., un lote para stock): ahora sí se alista.
    await db_conn.execute(
        "update public.productos set stock_actual = stock_actual + 7 where id = %s", (producto,)
    )
    res = await mover_comanda(client, token, comanda, "EN_ALISTAMIENTO")
    assert res.status_code == 200, res.text
    assert (await stock_de(db_conn, "productos", producto))["stock_reservado"] == 10


async def test_br016_lote_de_pedido_completa_la_reserva_y_mueve_la_comanda(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
    crear_cliente: CrearCliente,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto(stock="4")
    material = await insertar_material(db_conn, stock="100", nombre="Kraft del lote")
    await db_conn.execute(
        "insert into public.recetas (producto_id, material_id, cantidad_por_unidad) "
        "values (%s, %s, 1)",
        (producto, material),
    )
    conf = await pedido_confirmado(client, token, {producto: "10"}, await crear_cliente())
    pedido = conf["pedido"]["id"]  # type: ignore[index]
    assert conf["comanda"]["estado"] == "REQUIERE_PRODUCCION"  # type: ignore[index]

    lote = (
        await post(
            client,
            token,
            "/lotes",
            {
                "producto_id": str(producto),
                "cantidad_planificada": "6",
                "origen": "PEDIDO",
                "pedido_id": pedido,
            },
        )
    ).json()
    await post(
        client,
        token,
        f"/lotes/{lote['id']}/consumo",
        {"items": [{"material_id": str(material), "cantidad_real": "6"}]},
    )
    res = await post(client, token, f"/lotes/{lote['id']}/produccion", {"cantidad_producida": "6"})
    assert res.status_code == 200, res.text

    cur = await db_conn.execute(
        "select i.cantidad_reservada, c.estado from public.pedido_items i "
        "join public.comandas c on c.pedido_id = i.pedido_id where i.pedido_id = %s",
        (pedido,),
    )
    fila = await cur.fetchone()
    assert fila == {"cantidad_reservada": Decimal("10.000"), "estado": "EN_ALISTAMIENTO"}
    assert await stock_de(db_conn, "productos", producto) == {
        "stock_actual": 10,
        "stock_reservado": 10,
    }


async def test_lote_de_pedido_exige_pedido_confirmado(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    token = crear_token(await crear_usuario())
    producto = await crear_producto()
    borrador = (
        await post(
            client,
            token,
            "/pedidos",
            {
                "tipo_entrega": "INMEDIATA",
                "items": [{"producto_id": str(producto), "cantidad": "1"}],
            },
        )
    ).json()
    res = await client.post(
        "/api/v1/lotes",
        headers=auth(token),
        json={
            "producto_id": str(producto),
            "cantidad_planificada": "1",
            "origen": "PEDIDO",
            "pedido_id": borrador["id"],
        },
    )
    assert res.status_code == 400
    assert "no está confirmado" in res.json()["error"]["mensaje"]
