"""Consultas del dashboard (CUS-19). Solo lectura; fechas de Lima."""

from datetime import date, datetime

from psycopg import AsyncConnection
from psycopg.rows import DictRow

Conn = AsyncConnection[DictRow]
_ACTIVAS = "('PENDIENTE', 'REQUIERE_PRODUCCION', 'EN_ALISTAMIENTO', 'LISTA')"


async def ventas_por_dia(conn: Conn, desde: date, hasta: date) -> dict[date, float]:
    cur = await conn.execute(
        "select fecha, sum(total) as total from public.ventas "
        "where fecha between %(desde)s and %(hasta)s group by fecha",
        {"desde": desde, "hasta": hasta},
    )
    return {f["fecha"]: float(f["total"]) for f in await cur.fetchall()}


async def ingresos_por_mes(conn: Conn, desde: date) -> dict[date, float]:
    cur = await conn.execute(
        "select date_trunc('month', fecha)::date as mes, sum(total) as total "
        "from public.ventas where fecha >= %(desde)s group by 1",
        {"desde": desde},
    )
    return {f["mes"]: float(f["total"]) for f in await cur.fetchall()}


async def pedidos_por_dia(conn: Conn, inicio: datetime, fin: datetime) -> dict[date, int]:
    """Pedidos creados por día de Lima, sin los cancelados."""
    cur = await conn.execute(
        "select (creado_en at time zone 'America/Lima')::date as dia, count(*) as n "
        "from public.pedidos where creado_en >= %(inicio)s and creado_en < %(fin)s "
        "and estado <> 'CANCELADO' group by 1",
        {"inicio": inicio, "fin": fin},
    )
    return {f["dia"]: int(f["n"]) for f in await cur.fetchall()}


async def comandas_por_estado(conn: Conn) -> dict[str, int]:
    cur = await conn.execute(
        f"select estado::text, count(*) as n from public.comandas where estado in {_ACTIVAS} "
        "group by estado"
    )
    return {f["estado"]: int(f["n"]) for f in await cur.fetchall()}


async def conteos(conn: Conn) -> DictRow:
    cur = await conn.execute(
        "select"
        " (select count(*) from public.materiales where activo and stock_actual < stock_minimo)"
        "   as bajo_minimo,"
        " (select count(*) from public.lotes where estado = 'EN_PROCESO') as lotes_en_proceso,"
        " (select count(*) from public.compras where estado in ('PENDIENTE', 'PARCIAL'))"
        "   as recepciones_pendientes,"
        " (select count(*) from public.pedidos where estado = 'BORRADOR' and origen = 'WHATSAPP')"
        "   as borradores_whatsapp"
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila


async def pedidos_recientes(conn: Conn, limite: int = 5) -> list[DictRow]:
    cur = await conn.execute(
        "select p.id::text, p.codigo, c.nombre as cliente, p.total, p.estado::text,"
        " p.origen::text, p.creado_en "
        "from public.pedidos p left join public.clientes c on c.id = p.cliente_id "
        "order by p.creado_en desc limit %(limite)s",
        {"limite": limite},
    )
    return await cur.fetchall()


async def alertas(conn: Conn, limite: int = 5) -> list[DictRow]:
    cur = await conn.execute(
        "select id::text, tipo::text, mensaje, creado_en from public.alertas "
        "where not leida order by creado_en desc limit %(limite)s",
        {"limite": limite},
    )
    return await cur.fetchall()


async def entregas_de_hoy(conn: Conn, hoy: date) -> list[DictRow]:
    """Pedidos confirmados que se entregan hoy: inmediatos o programados para hoy o antes
    (atrasados), por prioridad de la comanda (BR-023)."""
    cur = await conn.execute(
        "select p.id::text as pedido_id, p.codigo, c.nombre as cliente,"
        " p.tipo_entrega::text, p.fecha_entrega, co.estado::text as estado_comanda "
        "from public.pedidos p "
        "left join public.clientes c on c.id = p.cliente_id "
        "left join public.comandas co on co.pedido_id = p.id "
        "where p.estado = 'CONFIRMADO' "
        "  and (p.tipo_entrega = 'INMEDIATA' or p.fecha_entrega <= %(hoy)s) "
        "order by co.prioridad nulls last, p.creado_en",
        {"hoy": hoy},
    )
    return await cur.fetchall()
