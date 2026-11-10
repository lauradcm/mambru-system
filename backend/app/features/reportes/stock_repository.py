"""SQL de los reportes de mermas e inventario. Solo lectura y agregación."""

from datetime import date, datetime
from decimal import Decimal

from psycopg.rows import DictRow

from app.features.reportes.repository import DIA_LIMA, Conn

Instantes = tuple[datetime, datetime]

# Un ítem de inventario, material o producto, con su código, nombre y unidad.
_ITEM = (
    "coalesce(m.codigo, p.codigo) as codigo, coalesce(m.nombre, p.nombre) as nombre,"
    " coalesce(m.unidad, 'unidad') as unidad"
)
_JOIN_ITEM = (
    "left join public.materiales m on m.id = x.material_id "
    "left join public.productos p on p.id = x.producto_id"
)


async def conteo_por_dia(conn: Conn, tabla: str, rango: Instantes) -> list[tuple[date, Decimal]]:
    """Registros por día de Lima. `tabla` es una constante del service, nunca del usuario."""
    assert tabla in ("mermas", "movimientos_inventario")
    cur = await conn.execute(
        f"select {DIA_LIMA.format(col='creado_en')} as dia, count(*) as n from public.{tabla} "
        "where creado_en >= %(inicio)s and creado_en < %(fin)s group by 1 order by 1",
        {"inicio": rango[0], "fin": rango[1]},
    )
    return [(f["dia"], Decimal(f["n"])) for f in await cur.fetchall()]


async def mermas_por_causa(conn: Conn, actual: Instantes, anterior: Instantes) -> list[DictRow]:
    """Cantidad perdida por ítem y causa (BR-017)."""
    cur = await conn.execute(
        "with x as ("
        "  select material_id, producto_id, tipo_item, causa, cantidad,"
        "    creado_en >= %(a0)s and creado_en < %(a1)s as en_actual,"
        "    creado_en >= %(b0)s and creado_en < %(b1)s as en_anterior"
        "  from public.mermas"
        "  where (creado_en >= %(a0)s and creado_en < %(a1)s)"
        "     or (creado_en >= %(b0)s and creado_en < %(b1)s)"
        ") "
        f"select x.tipo_item::text as tipo, {_ITEM}, x.causa,"
        "  count(*) filter (where x.en_actual) as registros,"
        "  coalesce(sum(x.cantidad) filter (where x.en_actual), 0) as cantidad,"
        "  coalesce(sum(x.cantidad) filter (where x.en_anterior), 0) as cantidad_anterior "
        f"from x {_JOIN_ITEM} "
        "group by 1, 2, 3, 4, x.causa order by cantidad desc, nombre",
        {"a0": actual[0], "a1": actual[1], "b0": anterior[0], "b1": anterior[1]},
    )
    return await cur.fetchall()


async def inventario(conn: Conn, actual: Instantes, anterior: Instantes) -> list[DictRow]:
    """Stock de hoy de cada ítem activo y sus movimientos del periodo. Los ajustes se
    muestran aparte para que sean visibles (Q-05, BR-010)."""
    cur = await conn.execute(
        "with mov as ("
        "  select material_id, producto_id,"
        "    sum(cantidad) filter (where tipo = 'ENTRADA' and en_actual) as entradas,"
        "    sum(cantidad) filter (where tipo = 'SALIDA' and en_actual) as salidas,"
        "    count(*) filter (where tipo = 'AJUSTE' and en_actual) as ajustes,"
        "    count(*) filter (where en_actual) as movimientos,"
        "    count(*) filter (where not en_actual) as movimientos_anterior"
        "  from (select *, creado_en >= %(a0)s and creado_en < %(a1)s as en_actual"
        "        from public.movimientos_inventario"
        "        where (creado_en >= %(a0)s and creado_en < %(a1)s)"
        "           or (creado_en >= %(b0)s and creado_en < %(b1)s)) t"
        "  group by material_id, producto_id"
        "), x as ("
        "  select 'MATERIAL' as tipo, id as material_id, null::uuid as producto_id,"
        "    stock_actual, stock_minimo from public.materiales where activo"
        "  union all"
        "  select 'PRODUCTO', null, id, stock_actual, null from public.productos where activo"
        ") "
        f"select x.tipo, {_ITEM}, x.stock_actual, x.stock_minimo,"
        "  coalesce(x.stock_actual < x.stock_minimo, false) as bajo_minimo,"
        "  coalesce(mov.entradas, 0) as entradas, coalesce(mov.salidas, 0) as salidas,"
        "  coalesce(mov.ajustes, 0) as ajustes, coalesce(mov.movimientos, 0) as movimientos,"
        "  coalesce(mov.movimientos_anterior, 0) as movimientos_anterior "
        f"from x {_JOIN_ITEM} "
        "left join mov on mov.material_id is not distinct from x.material_id"
        "  and mov.producto_id is not distinct from x.producto_id "
        "order by x.tipo, bajo_minimo desc, nombre",
        {"a0": actual[0], "a1": actual[1], "b0": anterior[0], "b1": anterior[1]},
    )
    return await cur.fetchall()
