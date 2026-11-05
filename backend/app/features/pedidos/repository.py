"""SQL de pedidos y comandas. Sin reglas: el service decide. El stock no se toca aquí."""

from collections.abc import Sequence
from datetime import date
from decimal import Decimal
from uuid import UUID

from psycopg import AsyncConnection
from psycopg.rows import DictRow

Conn = AsyncConnection[DictRow]

_PEDIDO = (
    "p.id, p.codigo, p.cliente_id, c.nombre as cliente, c.telefono, p.origen, p.estado, "
    "p.tipo_entrega, p.fecha_entrega, p.total, p.saldo, p.motivo_cancelacion, p.creado_por, "
    "p.creado_en"
)


async def cliente_activo(conn: Conn, cliente_id: UUID) -> DictRow | None:
    cur = await conn.execute(
        "select id, nombre, activo from public.clientes where id = %s", (cliente_id,)
    )
    return await cur.fetchone()


async def insertar_pedido(
    conn: Conn,
    *,
    cliente_id: UUID | None,
    tipo_entrega: str,
    fecha_entrega: date | None,
    total: Decimal,
    creado_por: UUID,
) -> UUID:
    cur = await conn.execute(
        "insert into public.pedidos (cliente_id, origen, tipo_entrega, fecha_entrega, total, "
        "saldo, creado_por) values (%s, 'MANUAL', %s, %s, %s, %s, %s) returning id",
        (cliente_id, tipo_entrega, fecha_entrega, total, total, creado_por),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila["id"]


async def actualizar_borrador(
    conn: Conn,
    pedido_id: UUID,
    *,
    cliente_id: UUID | None,
    tipo_entrega: str,
    fecha_entrega: date | None,
    total: Decimal,
) -> None:
    # Un borrador no tiene pagos: el saldo es el total.
    await conn.execute(
        "update public.pedidos set cliente_id = %s, tipo_entrega = %s, fecha_entrega = %s, "
        "total = %s, saldo = %s where id = %s",
        (cliente_id, tipo_entrega, fecha_entrega, total, total, pedido_id),
    )


async def reemplazar_items(
    conn: Conn, pedido_id: UUID, items: Sequence[tuple[UUID, Decimal, Decimal]]
) -> None:
    """items: (producto_id, cantidad, precio_unitario)."""
    await conn.execute("delete from public.pedido_items where pedido_id = %s", (pedido_id,))
    await conn.execute(
        "insert into public.pedido_items (pedido_id, producto_id, cantidad, precio_unitario) "
        "select %(p)s, i.producto_id, i.cantidad, i.precio "
        "from unnest(%(ids)s::uuid[], %(cants)s::numeric[], %(precios)s::numeric[]) "
        "  as i (producto_id, cantidad, precio)",
        {
            "p": pedido_id,
            "ids": [i[0] for i in items],
            "cants": [i[1] for i in items],
            "precios": [i[2] for i in items],
        },
    )


async def obtener_pedido(conn: Conn, pedido_id: UUID, *, bloquear: bool = False) -> DictRow | None:
    cur = await conn.execute(
        f"select {_PEDIDO} from public.pedidos p "
        "left join public.clientes c on c.id = p.cliente_id "
        f"where p.id = %s{' for update of p' if bloquear else ''}",
        (pedido_id,),
    )
    return await cur.fetchone()


async def items(conn: Conn, pedido_id: UUID) -> list[DictRow]:
    cur = await conn.execute(
        "select i.id, i.producto_id, pr.nombre as producto, i.cantidad, i.precio_unitario, "
        "i.cantidad_reservada, i.cantidad_entregada "
        "from public.pedido_items i join public.productos pr on pr.id = i.producto_id "
        "where i.pedido_id = %s order by pr.nombre",
        (pedido_id,),
    )
    return await cur.fetchall()


async def cambiar_estado_pedido(
    conn: Conn, pedido_id: UUID, estado: str, motivo: str | None = None
) -> None:
    await conn.execute(
        "update public.pedidos set estado = %s, "
        "motivo_cancelacion = coalesce(%s, motivo_cancelacion) where id = %s",
        (estado, motivo, pedido_id),
    )


async def sumar_reservada(conn: Conn, item_id: UUID, cantidad: Decimal) -> None:
    await conn.execute(
        "update public.pedido_items set cantidad_reservada = cantidad_reservada + %s where id = %s",
        (cantidad, item_id),
    )


_COMANDA = "id, pedido_id, prioridad, estado, actualizado_en"


async def insertar_comanda(conn: Conn, pedido_id: UUID, prioridad: int, estado: str) -> DictRow:
    cur = await conn.execute(
        f"insert into public.comandas (pedido_id, prioridad, estado) values (%s, %s, %s) "
        f"returning {_COMANDA}",
        (pedido_id, prioridad, estado),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila


async def obtener_comanda(
    conn: Conn, *, comanda_id: UUID | None = None, pedido_id: UUID | None = None
) -> DictRow | None:
    """Bloquea la comanda hasta el fin de la transacción (cambios de estado ordenados)."""
    columna, valor = ("id", comanda_id) if comanda_id else ("pedido_id", pedido_id)
    cur = await conn.execute(
        f"select {_COMANDA} from public.comandas where {columna} = %s for update", (valor,)
    )
    return await cur.fetchone()


async def cambiar_estado_comanda(
    conn: Conn, comanda_id: UUID, estado: str, usuario_id: UUID
) -> DictRow:
    cur = await conn.execute(
        f"update public.comandas set estado = %s where id = %s returning {_COMANDA}",
        (estado, comanda_id),
    )
    fila = await cur.fetchone()
    assert fila is not None
    await registrar_historial(conn, comanda_id, estado, usuario_id)
    return fila


async def registrar_historial(conn: Conn, comanda_id: UUID, estado: str, usuario_id: UUID) -> None:
    await conn.execute(
        "insert into public.comanda_historial (comanda_id, estado, creado_por) values (%s, %s, %s)",
        (comanda_id, estado, usuario_id),
    )
