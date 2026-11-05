"""SQL de catálogo para otras features (recetas, producto, contador de diseño). Sin stock."""

from uuid import UUID

from psycopg.rows import DictRow

from app.features.inventario.repository import Conn


async def obtener_producto(conn: Conn, producto_id: UUID) -> DictRow | None:
    cur = await conn.execute(
        "select id, nombre, es_impreso, activo, lotes_desde_cambio_diseno "
        "from public.productos where id = %s",
        (producto_id,),
    )
    return await cur.fetchone()


async def receta_con_stock(conn: Conn, producto_id: UUID) -> list[DictRow]:
    cur = await conn.execute(
        "select r.material_id, m.nombre, m.unidad, r.cantidad_por_unidad, m.stock_actual "
        "from public.recetas r join public.materiales m on m.id = r.material_id "
        "where r.producto_id = %s order by m.nombre",
        (producto_id,),
    )
    return await cur.fetchall()


async def sumar_lote_impreso(conn: Conn, producto_id: UUID) -> DictRow | None:
    """Suma 1 al contador solo si el producto es impreso; devuelve el valor nuevo."""
    cur = await conn.execute(
        "update public.productos set lotes_desde_cambio_diseno = lotes_desde_cambio_diseno + 1 "
        "where id = %s and es_impreso returning id, nombre, lotes_desde_cambio_diseno",
        (producto_id,),
    )
    return await cur.fetchone()


async def reiniciar_diseno(conn: Conn, producto_id: UUID) -> DictRow | None:
    cur = await conn.execute(
        "update public.productos set lotes_desde_cambio_diseno = 0 where id = %s "
        "returning id, nombre, es_impreso, lotes_desde_cambio_diseno",
        (producto_id,),
    )
    return await cur.fetchone()


async def leer_alertas_de_diseno(conn: Conn, producto_id: UUID) -> None:
    await conn.execute(
        "update public.alertas set leida = true "
        "where tipo = 'RENOVACION_DISENO' and ref_id = %s and not leida",
        (producto_id,),
    )


async def productos_para_venta(conn: Conn, producto_ids: list[UUID]) -> list[DictRow]:
    cur = await conn.execute(
        "select id, nombre, precio_venta, activo from public.productos where id = any(%s)",
        (producto_ids,),
    )
    return await cur.fetchall()
