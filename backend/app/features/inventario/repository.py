"""SQL de inventario. Cada cambio de stock es un solo UPDATE … WHERE … RETURNING (RNF-07)."""

from decimal import Decimal
from uuid import UUID

from psycopg import AsyncConnection, sql
from psycopg.rows import DictRow

from app.features.inventario.schemas import OrigenMovimiento, TipoItem, TipoMovimiento

Conn = AsyncConnection[DictRow]

_TABLA = {TipoItem.MATERIAL: "materiales", TipoItem.PRODUCTO: "productos"}

# Columnas comunes de un ítem tras el cambio. Los materiales no reservan; los productos no
# tienen mínimo ni unidad.
_ITEM = {
    TipoItem.MATERIAL: sql.SQL(
        "t.id, t.nombre, t.unidad, t.stock_actual, t.stock_minimo, 0::numeric as stock_reservado"
    ),
    TipoItem.PRODUCTO: sql.SQL(
        "t.id, t.nombre, null::text as unidad, t.stock_actual, null::numeric as stock_minimo, "
        "t.stock_reservado"
    ),
}
_RESERVADO = {
    TipoItem.MATERIAL: sql.SQL("0"),
    TipoItem.PRODUCTO: sql.SQL("t.stock_reservado"),
}


def _tabla(tipo_item: TipoItem) -> sql.Composed:
    return sql.SQL("public.{} as t").format(sql.Identifier(_TABLA[tipo_item]))


async def sumar_stock(
    conn: Conn, tipo_item: TipoItem, item_id: UUID, cantidad: Decimal
) -> DictRow | None:
    query = sql.SQL(
        "update {tabla} set stock_actual = t.stock_actual + %(n)s where t.id = %(id)s "
        "returning {item}"
    ).format(tabla=_tabla(tipo_item), item=_ITEM[tipo_item])
    cur = await conn.execute(query, {"id": item_id, "n": cantidad})
    return await cur.fetchone()


async def restar_stock(
    conn: Conn, tipo_item: TipoItem, item_id: UUID, cantidad: Decimal
) -> DictRow | None:
    """Sin filas si no alcanza: en productos, lo reservado no puede salir (BR-009, BR-011)."""
    query = sql.SQL(
        "update {tabla} set stock_actual = t.stock_actual - %(n)s "
        "where t.id = %(id)s and t.stock_actual - {reservado} >= %(n)s returning {item}"
    ).format(tabla=_tabla(tipo_item), reservado=_RESERVADO[tipo_item], item=_ITEM[tipo_item])
    cur = await conn.execute(query, {"id": item_id, "n": cantidad})
    return await cur.fetchone()


async def fijar_stock(
    conn: Conn, tipo_item: TipoItem, item_id: UUID, nuevo: Decimal
) -> DictRow | None:
    """Fija el stock y devuelve también el anterior, en una sola sentencia con la fila bloqueada.

    Sin filas si no existe o si el nuevo stock queda por debajo de lo reservado.
    """
    query = sql.SQL(
        "update {tabla} set stock_actual = %(n)s "
        "from (select id, stock_actual from public.{nombre} where id = %(id)s for update) a "
        "where t.id = a.id and {reservado} <= %(n)s "
        "returning {item}, a.stock_actual as stock_anterior"
    ).format(
        tabla=_tabla(tipo_item),
        nombre=sql.Identifier(_TABLA[tipo_item]),
        reservado=_RESERVADO[tipo_item],
        item=_ITEM[tipo_item],
    )
    cur = await conn.execute(query, {"id": item_id, "n": nuevo})
    return await cur.fetchone()


async def obtener_item(conn: Conn, tipo_item: TipoItem, item_id: UUID) -> DictRow | None:
    """Solo para el detalle de un error, después de que el UPDATE no aplicó."""
    query = sql.SQL("select {item} from {tabla} where t.id = %(id)s").format(
        tabla=_tabla(tipo_item), item=_ITEM[tipo_item]
    )
    cur = await conn.execute(query, {"id": item_id})
    return await cur.fetchone()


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


async def insertar_movimiento(
    conn: Conn,
    *,
    tipo_item: TipoItem,
    item_id: UUID,
    tipo: TipoMovimiento,
    cantidad: Decimal,
    stock_resultante: Decimal,
    motivo: str | None,
    origen: OrigenMovimiento,
    origen_id: UUID | None,
    creado_por: UUID,
) -> DictRow:
    columna = "material_id" if tipo_item is TipoItem.MATERIAL else "producto_id"
    query = sql.SQL(
        "insert into public.movimientos_inventario (tipo_item, {col}, tipo, cantidad, "
        "stock_resultante, motivo, origen, origen_id, creado_por) "
        "values (%(tipo_item)s, %(item_id)s, %(tipo)s, %(cantidad)s, %(stock_resultante)s, "
        "%(motivo)s, %(origen)s, %(origen_id)s, %(creado_por)s) "
        "returning id, tipo_item, {col} as item_id, tipo, cantidad, stock_resultante, motivo, "
        "origen, origen_id, creado_por, creado_en"
    ).format(col=sql.Identifier(columna))
    cur = await conn.execute(
        query,
        {
            "tipo_item": tipo_item,
            "item_id": item_id,
            "tipo": tipo,
            "cantidad": cantidad,
            "stock_resultante": stock_resultante,
            "motivo": motivo,
            "origen": origen,
            "origen_id": origen_id,
            "creado_por": creado_por,
        },
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila


async def crear_alerta_si_no_hay_pendiente(
    conn: Conn, tipo: str, ref_id: UUID, mensaje: str
) -> bool:
    """El índice único parcial `alertas_una_no_leida` evita el duplicado aun en concurrencia."""
    cur = await conn.execute(
        "insert into public.alertas (tipo, ref_id, mensaje) values (%(tipo)s, %(ref)s, %(msg)s) "
        "on conflict (tipo, ref_id) where not leida do nothing",
        {"tipo": tipo, "ref": ref_id, "msg": mensaje},
    )
    return cur.rowcount == 1
