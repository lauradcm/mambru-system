"""SQL de entregas, ventas, pagos y devoluciones."""

from collections.abc import Sequence
from decimal import Decimal
from uuid import UUID

from psycopg.rows import DictRow

from app.features.pedidos.repository import Conn


async def sumar_entregada(conn: Conn, item_id: UUID, cantidad: Decimal) -> None:
    await conn.execute(
        "update public.pedido_items set cantidad_entregada = cantidad_entregada + %s where id = %s",
        (cantidad, item_id),
    )


async def venta_de_pedido(conn: Conn, pedido_id: UUID) -> DictRow | None:
    cur = await conn.execute(
        "select id, fecha, total from public.ventas where pedido_id = %s", (pedido_id,)
    )
    return await cur.fetchone()


async def insertar_venta(conn: Conn, pedido_id: UUID, cliente_id: UUID) -> UUID:
    # La fecha de la venta es el día de la primera entrega en Lima.
    cur = await conn.execute(
        "insert into public.ventas (pedido_id, cliente_id, fecha, total) "
        "values (%s, %s, (now() at time zone 'America/Lima')::date, 0) returning id",
        (pedido_id, cliente_id),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila["id"]


async def sumar_venta_item(
    conn: Conn, venta_id: UUID, producto_id: UUID, cantidad: Decimal, precio: Decimal
) -> None:
    """Una línea por producto: la entrega siguiente suma a la anterior."""
    await conn.execute(
        "insert into public.venta_items (venta_id, producto_id, cantidad, precio_unitario) "
        "values (%s, %s, %s, %s) on conflict (venta_id, producto_id) "
        "do update set cantidad = venta_items.cantidad + excluded.cantidad",
        (venta_id, producto_id, cantidad, precio),
    )


async def recalcular_venta(conn: Conn, venta_id: UUID) -> DictRow:
    cur = await conn.execute(
        "update public.ventas v set total = ("
        "  select coalesce(round(sum(cantidad * precio_unitario), 2), 0) "
        "  from public.venta_items where venta_id = v.id"
        ") where v.id = %s "
        "returning id, fecha, total",
        (venta_id,),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila


async def items_de_venta(conn: Conn, venta_id: UUID) -> list[DictRow]:
    cur = await conn.execute(
        "select producto_id, cantidad, precio_unitario from public.venta_items where venta_id = %s",
        (venta_id,),
    )
    return await cur.fetchall()


async def restar_saldo(conn: Conn, pedido_id: UUID, monto: Decimal) -> DictRow | None:
    """BR-026: el saldo nunca queda negativo (sin filas si el monto lo supera)."""
    cur = await conn.execute(
        "update public.pedidos set saldo = saldo - %(m)s where id = %(id)s and saldo >= %(m)s "
        "returning saldo",
        {"id": pedido_id, "m": monto},
    )
    return await cur.fetchone()


_PAGO = "id, comprobante_numero, monto, medio, creado_en"


async def insertar_pago(
    conn: Conn, pedido_id: UUID, monto: Decimal, medio: str, creado_por: UUID
) -> DictRow:
    cur = await conn.execute(
        f"insert into public.pagos (pedido_id, monto, medio, creado_por) values (%s, %s, %s, %s) "
        f"returning {_PAGO}",
        (pedido_id, monto, medio, creado_por),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila


async def pagos(conn: Conn, pedido_id: UUID) -> list[DictRow]:
    cur = await conn.execute(
        f"select {_PAGO} from public.pagos where pedido_id = %s order by creado_en", (pedido_id,)
    )
    return await cur.fetchall()


async def devuelto_por_producto(conn: Conn, pedido_id: UUID) -> dict[UUID, Decimal]:
    cur = await conn.execute(
        "select di.producto_id, sum(di.cantidad) as cantidad from public.devolucion_items di "
        "join public.devoluciones d on d.id = di.devolucion_id where d.pedido_id = %s "
        "group by di.producto_id",
        (pedido_id,),
    )
    return {f["producto_id"]: f["cantidad"] for f in await cur.fetchall()}


async def insertar_devolucion(
    conn: Conn,
    pedido_id: UUID,
    motivo: str,
    items: Sequence[tuple[UUID, Decimal, str]],
    creado_por: UUID,
) -> DictRow:
    """items: (producto_id, cantidad, destino)."""
    cur = await conn.execute(
        "insert into public.devoluciones (pedido_id, motivo, creado_por) values (%s, %s, %s) "
        "returning id, pedido_id, motivo, creado_en",
        (pedido_id, motivo, creado_por),
    )
    fila = await cur.fetchone()
    assert fila is not None
    await conn.execute(
        "insert into public.devolucion_items (devolucion_id, producto_id, cantidad, destino) "
        "select %(d)s, i.producto_id, i.cantidad, i.destino::public.destino_devolucion "
        "from unnest(%(ids)s::uuid[], %(cants)s::numeric[], %(dest)s::text[]) "
        "  as i (producto_id, cantidad, destino)",
        {
            "d": fila["id"],
            "ids": [i[0] for i in items],
            "cants": [i[1] for i in items],
            "dest": [i[2] for i in items],
        },
    )
    return fila
