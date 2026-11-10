"""SQL de los reportes de ventas y producción. Solo lectura y agregación."""

from datetime import date, datetime
from decimal import Decimal

from psycopg import AsyncConnection
from psycopg.rows import DictRow

Conn = AsyncConnection[DictRow]
# Día de Lima de una columna timestamptz.
DIA_LIMA = "(({col}) at time zone 'America/Lima')::date"


async def ventas_por_dia(conn: Conn, desde: date, hasta: date) -> list[tuple[date, Decimal]]:
    cur = await conn.execute(
        "select fecha, sum(total) as total from public.ventas "
        "where fecha between %(desde)s and %(hasta)s group by fecha order by fecha",
        {"desde": desde, "hasta": hasta},
    )
    return [(f["fecha"], f["total"]) for f in await cur.fetchall()]


async def ventas_por_producto(
    conn: Conn, desde: date, hasta: date, ant_desde: date, ant_hasta: date
) -> list[DictRow]:
    """Unidades e ingresos por producto en el periodo y en el de comparación."""
    cur = await conn.execute(
        "with lineas as ("
        "  select vi.producto_id, vi.cantidad, vi.cantidad * vi.precio_unitario as importe,"
        "    v.fecha between %(desde)s and %(hasta)s as en_actual,"
        "    v.fecha between %(ant_desde)s and %(ant_hasta)s as en_anterior"
        "  from public.venta_items vi join public.ventas v on v.id = vi.venta_id"
        "  where v.fecha between %(desde)s and %(hasta)s"
        "     or v.fecha between %(ant_desde)s and %(ant_hasta)s"
        ") "
        "select p.codigo, p.nombre,"
        "  coalesce(sum(l.cantidad) filter (where l.en_actual), 0) as cantidad,"
        "  coalesce(sum(l.importe) filter (where l.en_actual), 0) as total,"
        "  coalesce(sum(l.cantidad) filter (where l.en_anterior), 0) as cantidad_anterior,"
        "  coalesce(sum(l.importe) filter (where l.en_anterior), 0) as total_anterior "
        "from lineas l join public.productos p on p.id = l.producto_id "
        "group by p.codigo, p.nombre order by total desc, p.nombre",
        {"desde": desde, "hasta": hasta, "ant_desde": ant_desde, "ant_hasta": ant_hasta},
    )
    return await cur.fetchall()


async def produccion_por_dia(
    conn: Conn, inicio: datetime, fin: datetime
) -> list[tuple[date, Decimal]]:
    cur = await conn.execute(
        f"select {DIA_LIMA.format(col='terminado_en')} as dia,"
        "  sum(cantidad_producida) as cantidad from public.lotes "
        "where estado = 'TERMINADO' and terminado_en >= %(inicio)s and terminado_en < %(fin)s "
        "group by 1 order by 1",
        {"inicio": inicio, "fin": fin},
    )
    return [(f["dia"], f["cantidad"]) for f in await cur.fetchall()]


async def produccion_por_producto(
    conn: Conn, actual: tuple[datetime, datetime], anterior: tuple[datetime, datetime]
) -> list[DictRow]:
    """Lotes terminados por producto: planificado, producido y diferencia (BR-016)."""
    cur = await conn.execute(
        "with l as ("
        "  select producto_id, cantidad_planificada, cantidad_producida,"
        "    terminado_en >= %(a0)s and terminado_en < %(a1)s as en_actual,"
        "    terminado_en >= %(b0)s and terminado_en < %(b1)s as en_anterior"
        "  from public.lotes where estado = 'TERMINADO'"
        "    and ((terminado_en >= %(a0)s and terminado_en < %(a1)s)"
        "      or (terminado_en >= %(b0)s and terminado_en < %(b1)s))"
        ") "
        "select p.codigo, p.nombre,"
        "  count(*) filter (where l.en_actual) as lotes,"
        "  coalesce(sum(l.cantidad_planificada) filter (where l.en_actual), 0) as planificado,"
        "  coalesce(sum(l.cantidad_producida) filter (where l.en_actual), 0) as producido,"
        "  coalesce(sum(l.cantidad_planificada - l.cantidad_producida)"
        "    filter (where l.en_actual), 0) as diferencia,"
        "  coalesce(sum(l.cantidad_producida) filter (where l.en_anterior), 0)"
        "    as producido_anterior "
        "from l join public.productos p on p.id = l.producto_id "
        "group by p.codigo, p.nombre order by producido desc, p.nombre",
        {"a0": actual[0], "a1": actual[1], "b0": anterior[0], "b1": anterior[1]},
    )
    return await cur.fetchall()
