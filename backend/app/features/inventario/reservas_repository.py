"""SQL de reservas de productos terminados (BR-009, BR-011). Un solo UPDATE por cambio."""

from decimal import Decimal
from uuid import UUID

from psycopg import sql
from psycopg.rows import DictRow

from app.features.inventario.repository import _ITEM, Conn
from app.features.inventario.schemas import TipoItem


async def sumar_reserva(conn: Conn, producto_id: UUID, cantidad: Decimal) -> DictRow | None:
    cur = await conn.execute(
        "update public.productos as t set stock_reservado = t.stock_reservado + %(n)s "
        "where t.id = %(id)s and t.stock_actual - t.stock_reservado >= %(n)s "
        "returning t.id, t.stock_actual, t.stock_reservado",
        {"id": producto_id, "n": cantidad},
    )
    return await cur.fetchone()


async def restar_reserva(conn: Conn, producto_id: UUID, cantidad: Decimal) -> DictRow | None:
    cur = await conn.execute(
        "update public.productos as t set stock_reservado = t.stock_reservado - %(n)s "
        "where t.id = %(id)s and t.stock_reservado >= %(n)s "
        "returning t.id, t.stock_actual, t.stock_reservado",
        {"id": producto_id, "n": cantidad},
    )
    return await cur.fetchone()


async def sumar_reserva_disponible(
    conn: Conn, producto_id: UUID, cantidad: Decimal
) -> DictRow | None:
    """Reserva lo que haya hasta `cantidad` en un solo UPDATE; devuelve cuánto se reservó."""
    cur = await conn.execute(
        "update public.productos as t "
        "set stock_reservado = t.stock_reservado "
        "  + least(%(n)s, greatest(t.stock_actual - t.stock_reservado, 0)) "
        "from (select id, stock_reservado from public.productos where id = %(id)s for update) a "
        "where t.id = a.id "
        "returning t.id, t.stock_reservado - a.stock_reservado as reservado",
        {"id": producto_id, "n": cantidad},
    )
    return await cur.fetchone()


async def despachar_reservado(conn: Conn, producto_id: UUID, cantidad: Decimal) -> DictRow | None:
    """Sale del stock físico y de lo reservado a la vez: nunca rompe reservado ≤ actual."""
    query = sql.SQL(
        "update public.productos as t set stock_actual = t.stock_actual - %(n)s, "
        "stock_reservado = t.stock_reservado - %(n)s "
        "where t.id = %(id)s and t.stock_reservado >= %(n)s returning {item}"
    ).format(item=_ITEM[TipoItem.PRODUCTO])
    cur = await conn.execute(query, {"id": producto_id, "n": cantidad})
    return await cur.fetchone()
