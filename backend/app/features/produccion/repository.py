"""SQL de producción. Sin reglas: el service decide. El stock no se toca aquí (inventario)."""

from collections.abc import Sequence
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from psycopg import AsyncConnection
from psycopg.rows import DictRow

Conn = AsyncConnection[DictRow]

_LOTE = (
    "l.id, l.numero, l.producto_id, p.nombre as producto, l.origen, l.pedido_id, "
    "l.cantidad_planificada, l.cantidad_producida, l.diferencia, l.causa_diferencia, l.estado, "
    "l.creado_por, l.creado_en, l.terminado_en"
)


async def insertar_lote(
    conn: Conn,
    *,
    producto_id: UUID,
    origen: str,
    pedido_id: UUID | None,
    cantidad: Decimal,
    creado_por: UUID,
) -> UUID:
    cur = await conn.execute(
        "insert into public.lotes (producto_id, origen, pedido_id, cantidad_planificada, "
        "creado_por) values (%s, %s, %s, %s, %s) returning id",
        (producto_id, origen, pedido_id, cantidad, creado_por),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila["id"]


async def insertar_consumos(
    conn: Conn, lote_id: UUID, esperados: Sequence[tuple[UUID, Decimal]]
) -> None:
    await conn.execute(
        "insert into public.lote_consumos (lote_id, material_id, cantidad_esperada) "
        "select %(lote)s, e.material_id, e.cantidad "
        "from unnest(%(mats)s::uuid[], %(cants)s::numeric[]) as e (material_id, cantidad)",
        {"lote": lote_id, "mats": [e[0] for e in esperados], "cants": [e[1] for e in esperados]},
    )


async def obtener_lote(conn: Conn, lote_id: UUID, *, bloquear: bool = False) -> DictRow | None:
    """Con `bloquear`, la fila queda tomada hasta el fin de la transacción (consumo/producción)."""
    cur = await conn.execute(
        f"select {_LOTE} from public.lotes l join public.productos p on p.id = l.producto_id "
        f"where l.id = %s{' for update of l' if bloquear else ''}",
        (lote_id,),
    )
    return await cur.fetchone()


async def consumos(conn: Conn, lote_id: UUID) -> list[DictRow]:
    cur = await conn.execute(
        "select c.material_id, m.nombre, m.unidad, c.cantidad_esperada, c.cantidad_real "
        "from public.lote_consumos c join public.materiales m on m.id = c.material_id "
        "where c.lote_id = %s order by m.nombre",
        (lote_id,),
    )
    return await cur.fetchall()


async def fijar_consumo_real(
    conn: Conn, lote_id: UUID, material_id: UUID, cantidad: Decimal
) -> None:
    await conn.execute(
        "update public.lote_consumos set cantidad_real = %s "
        "where lote_id = %s and material_id = %s",
        (cantidad, lote_id, material_id),
    )


async def terminar_lote(conn: Conn, lote_id: UUID, producida: Decimal, causa: str | None) -> None:
    await conn.execute(
        "update public.lotes set cantidad_producida = %s, causa_diferencia = %s, "
        "estado = 'TERMINADO', terminado_en = now() where id = %s",
        (producida, causa, lote_id),
    )


async def existe_lote(conn: Conn, lote_id: UUID) -> bool:
    cur = await conn.execute("select 1 from public.lotes where id = %s", (lote_id,))
    return await cur.fetchone() is not None


async def insertar_merma(
    conn: Conn,
    *,
    merma_id: UUID,
    lote_id: UUID | None,
    tipo_item: str,
    item_id: UUID,
    cantidad: Decimal,
    causa: str,
    creado_por: UUID,
) -> DictRow:
    columna = "material_id" if tipo_item == "MATERIAL" else "producto_id"
    cur = await conn.execute(
        f"insert into public.mermas (id, lote_id, tipo_item, {columna}, cantidad, causa, "
        "creado_por) values (%s, %s, %s, %s, %s, %s, %s) "
        f"returning id, lote_id, tipo_item, {columna} as item_id, cantidad, causa, creado_por, "
        "creado_en",
        (merma_id, lote_id, tipo_item, item_id, cantidad, causa, creado_por),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila


async def avance(
    conn: Conn, periodo: str, desde: datetime, hasta: datetime, hoy: date
) -> list[DictRow]:
    """Producido en [desde, hasta) por lotes TERMINADO y la meta vigente a `hoy` (BR-019)."""
    cur = await conn.execute(
        "with metas as ("
        "  select distinct on (producto_id) producto_id, cantidad from public.metas_produccion "
        "  where periodo = %(periodo)s and vigente_desde <= %(hoy)s "
        "  order by producto_id, vigente_desde desc"
        "), producido as ("
        "  select producto_id, sum(cantidad_producida) as cantidad from public.lotes "
        "  where estado = 'TERMINADO' and terminado_en >= %(desde)s and terminado_en < %(hasta)s "
        "  group by producto_id"
        ") "
        "select p.id as producto_id, p.nombre, coalesce(pr.cantidad, 0) as producido, "
        "  m.cantidad as meta "
        "from public.productos p "
        "left join metas m on m.producto_id = p.id "
        "left join producido pr on pr.producto_id = p.id "
        "where m.producto_id is not null or pr.producto_id is not null "
        "order by p.nombre",
        {"periodo": periodo, "hoy": hoy, "desde": desde, "hasta": hasta},
    )
    return await cur.fetchall()
