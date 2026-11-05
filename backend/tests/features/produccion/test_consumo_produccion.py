"""Consumo (BR-015) y producción (BR-016) de un lote."""

from uuid import UUID

from httpx import AsyncClient, Response

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import contar, stock_de
from tests.features.produccion.conftest import CrearProducto, consumir, crear_lote_api


async def _producir(
    client: AsyncClient, token: str, lote: object, cuerpo: dict[str, object]
) -> Response:
    return await client.post(f"/api/v1/lotes/{lote}/produccion", headers=auth(token), json=cuerpo)


async def _lote(
    client: AsyncClient, token: str, crear: CrearProducto, stock_hojas: str = "500"
) -> tuple[UUID, dict[str, UUID], dict[str, object]]:
    producto, mats = await crear({"Hojas": ("2", stock_hojas), "Cola": ("0.01", "5")})
    return producto, mats, await crear_lote_api(client, token, producto, "100")


async def test_br015_consumo_descuenta_los_materiales(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    trabajador = await crear_usuario()
    token = crear_token(trabajador)
    _, mats, lote = await _lote(client, token, producto_con_receta)
    res = await consumir(client, token, lote["id"], {mats["Hojas"]: "205", mats["Cola"]: "1"})
    assert res.status_code == 200, res.text
    reales = {m["nombre"]: m["cantidad_real"] for m in res.json()["materiales"]}
    assert reales == {"Hojas": 205, "Cola": 1}
    assert (await stock_de(db_conn, "materiales", mats["Hojas"]))["stock_actual"] == 295
    assert (await stock_de(db_conn, "materiales", mats["Cola"]))["stock_actual"] == 4
    cur = await db_conn.execute(
        "select tipo, origen, origen_id, creado_por from public.movimientos_inventario "
        "where material_id = %s",
        (mats["Hojas"],),
    )
    mov = await cur.fetchone()
    assert mov is not None
    assert (mov["tipo"], mov["origen"], str(mov["origen_id"])) == ("SALIDA", "CONSUMO", lote["id"])
    assert mov["creado_por"] == trabajador


async def test_br015_consumo_sin_stock_responde_409_sin_cambios(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    token = crear_token(await crear_usuario())
    _, mats, lote = await _lote(client, token, producto_con_receta, stock_hojas="150")
    # La cola sí alcanza y va primero por nombre; las hojas no: nada debe quedar aplicado.
    res = await consumir(client, token, lote["id"], {mats["Cola"]: "1", mats["Hojas"]: "200"})
    assert res.status_code == 409
    assert res.json()["error"]["codigo"] == "STOCK_INSUFICIENTE"
    assert (await stock_de(db_conn, "materiales", mats["Hojas"]))["stock_actual"] == 150
    assert (await stock_de(db_conn, "materiales", mats["Cola"]))["stock_actual"] == 5
    sql = (
        "select count(*) from public.lote_consumos where lote_id = %s and cantidad_real is not null"
    )
    assert await contar(db_conn, sql, lote["id"]) == 0
    sql = "select count(*) from public.movimientos_inventario where origen_id = %s"
    assert await contar(db_conn, sql, lote["id"]) == 0


async def test_br015_consumo_repetido_responde_400(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    token = crear_token(await crear_usuario())
    _, mats, lote = await _lote(client, token, producto_con_receta)
    cantidades = {mats["Hojas"]: "200", mats["Cola"]: "1"}
    await consumir(client, token, lote["id"], cantidades)
    res = await consumir(client, token, lote["id"], cantidades)
    assert res.status_code == 400
    assert "ya se registró" in res.json()["error"]["mensaje"]


async def test_br015_consumo_debe_cubrir_los_materiales_del_lote(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    token = crear_token(await crear_usuario())
    _, mats, lote = await _lote(client, token, producto_con_receta)
    res = await consumir(client, token, lote["id"], {mats["Hojas"]: "200"})
    assert res.status_code == 400


async def test_br016_produccion_sin_consumo_responde_400(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    token = crear_token(await crear_usuario())
    _, _, lote = await _lote(client, token, producto_con_receta)
    res = await _producir(client, token, lote["id"], {"cantidad_producida": "100"})
    assert res.status_code == 400
    assert "Primero registra el consumo" in res.json()["error"]["mensaje"]


async def test_br016_produccion_menor_sin_causa_responde_400(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    token = crear_token(await crear_usuario())
    _, mats, lote = await _lote(client, token, producto_con_receta)
    await consumir(client, token, lote["id"], {mats["Hojas"]: "200", mats["Cola"]: "1"})
    res = await _producir(
        client, token, lote["id"], {"cantidad_producida": "95", "causa_diferencia": "  "}
    )
    assert res.status_code == 400
    assert "indica la causa" in res.json()["error"]["mensaje"]


async def test_br016_registrar_95_de_100_suma_95_y_guarda_la_diferencia(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    producto_con_receta: CrearProducto,
) -> None:
    token = crear_token(await crear_usuario())
    producto, mats, lote = await _lote(client, token, producto_con_receta)
    await consumir(client, token, lote["id"], {mats["Hojas"]: "200", mats["Cola"]: "1"})
    cuerpo = {"cantidad_producida": "95", "causa_diferencia": "5 bolsas mal pegadas"}
    res = await _producir(client, token, lote["id"], cuerpo)
    assert res.status_code == 200, res.text
    terminado = res.json()
    assert terminado["estado"] == "TERMINADO"
    assert terminado["terminado_en"] is not None
    assert terminado["cantidad_producida"] == 95
    assert terminado["diferencia"] == 5
    assert terminado["causa_diferencia"] == "5 bolsas mal pegadas"
    assert (await stock_de(db_conn, "productos", producto))["stock_actual"] == 95
    cur = await db_conn.execute(
        "select tipo, origen from public.movimientos_inventario where producto_id = %s",
        (producto,),
    )
    assert await cur.fetchall() == [{"tipo": "ENTRADA", "origen": "PRODUCCION"}]

    otra = await _producir(client, token, lote["id"], {"cantidad_producida": "1"})
    assert otra.status_code == 400  # un lote terminado no se vuelve a registrar
