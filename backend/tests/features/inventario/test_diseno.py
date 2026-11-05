"""POST /productos/{id}/diseno-renovado: BR-018 (reinicia el contador de lotes impresos)."""

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import CrearItem, contar


async def _impreso(conn: Conn, crear_producto: CrearItem, lotes: int) -> object:
    producto = await crear_producto()
    await conn.execute(
        "update public.productos set es_impreso = true, lotes_desde_cambio_diseno = %s "
        "where id = %s",
        (lotes, producto),
    )
    await conn.execute(
        "insert into public.alertas (tipo, ref_id, mensaje) "
        "values ('RENOVACION_DISENO', %s, 'Renovar diseño')",
        (producto,),
    )
    return producto


async def test_br018_diseno_renovado_reinicia_el_contador_y_lee_la_alerta(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    producto = await _impreso(db_conn, crear_producto, 3)
    res = await client.post(
        f"/api/v1/productos/{producto}/diseno-renovado", headers=auth(crear_token(admin))
    )
    assert res.status_code == 200, res.text
    assert res.json()["lotes_desde_cambio_diseno"] == 0
    sql = (
        "select count(*) from public.alertas "
        "where tipo = 'RENOVACION_DISENO' and ref_id = %s and not leida"
    )
    assert await contar(db_conn, sql, producto) == 0


async def test_br018_trabajador_no_renueva_el_diseno(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    producto = await _impreso(db_conn, crear_producto, 2)
    res = await client.post(
        f"/api/v1/productos/{producto}/diseno-renovado", headers=auth(crear_token(trabajador))
    )
    assert res.status_code == 403
    cur = await db_conn.execute(
        "select lotes_desde_cambio_diseno from public.productos where id = %s", (producto,)
    )
    fila = await cur.fetchone()
    assert fila is not None and fila["lotes_desde_cambio_diseno"] == 2


async def test_br018_producto_no_impreso_responde_400(
    client: AsyncClient,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    producto = await crear_producto()
    res = await client.post(
        f"/api/v1/productos/{producto}/diseno-renovado", headers=auth(crear_token(admin))
    )
    assert res.status_code == 400
