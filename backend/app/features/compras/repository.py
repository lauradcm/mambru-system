"""SQL de compras. Sin reglas: el service decide; aquí solo se lee y escribe."""

from collections.abc import Sequence
from decimal import Decimal
from uuid import UUID

from psycopg import AsyncConnection
from psycopg.rows import DictRow

Conn = AsyncConnection[DictRow]


async def obtener_proveedor(conn: Conn, proveedor_id: UUID) -> DictRow | None:
    cur = await conn.execute(
        "select id, razon_social, activo from public.proveedores where id = %s", (proveedor_id,)
    )
    return await cur.fetchone()


async def materiales_de_proveedor(
    conn: Conn, proveedor_id: UUID, material_ids: Sequence[UUID]
) -> list[DictRow]:
    """Los materiales pedidos, con su estado y si el proveedor los ofrece."""
    cur = await conn.execute(
        "select m.id, m.nombre, m.activo, pm.proveedor_id is not null as ofrecido "
        "from public.materiales m "
        "left join public.proveedor_materiales pm "
        "  on pm.material_id = m.id and pm.proveedor_id = %(prov)s "
        "where m.id = any(%(ids)s)",
        {"prov": proveedor_id, "ids": list(material_ids)},
    )
    return await cur.fetchall()


async def insertar_compra(
    conn: Conn,
    *,
    proveedor_id: UUID,
    total: Decimal,
    evidencia_path: str | None,
    creado_por: UUID,
) -> DictRow:
    cur = await conn.execute(
        "insert into public.compras (proveedor_id, total, evidencia_path, creado_por) "
        "values (%(prov)s, %(total)s, %(evidencia)s, %(uid)s) "
        "returning id, codigo, proveedor_id, fecha, estado, total, evidencia_path, creado_por, "
        "creado_en",
        {"prov": proveedor_id, "total": total, "evidencia": evidencia_path, "uid": creado_por},
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila


async def insertar_items(
    conn: Conn, compra_id: UUID, items: Sequence[tuple[UUID, Decimal, Decimal]]
) -> list[DictRow]:
    """items: (material_id, cantidad, precio_unitario)."""
    cur = await conn.execute(
        "insert into public.compra_items (compra_id, material_id, cantidad, precio_unitario) "
        "select %(compra)s, i.material_id, i.cantidad, i.precio "
        "from unnest(%(mats)s::uuid[], %(cants)s::numeric[], %(precios)s::numeric[]) "
        "  as i (material_id, cantidad, precio) "
        "returning id, material_id, cantidad, cantidad_recibida, precio_unitario",
        {
            "compra": compra_id,
            "mats": [i[0] for i in items],
            "cants": [i[1] for i in items],
            "precios": [i[2] for i in items],
        },
    )
    return await cur.fetchall()


async def listar_pendientes(conn: Conn) -> list[DictRow]:
    """Compras PENDIENTE o PARCIAL con sus ítems. Sin columnas de precio (RNF-02)."""
    cur = await conn.execute(
        "select c.id, c.codigo, p.razon_social as proveedor, c.fecha, c.estado, "
        "  json_agg(json_build_object("
        "    'material_id', m.id, 'nombre', m.nombre, 'unidad', m.unidad, "
        "    'cantidad', ci.cantidad, 'cantidad_recibida', ci.cantidad_recibida"
        "  ) order by m.nombre) as items "
        "from public.compras c "
        "join public.proveedores p on p.id = c.proveedor_id "
        "join public.compra_items ci on ci.compra_id = c.id "
        "join public.materiales m on m.id = ci.material_id "
        "where c.estado in ('PENDIENTE', 'PARCIAL') "
        "group by c.id, p.razon_social "
        "order by c.fecha, c.codigo"
    )
    return await cur.fetchall()


async def bloquear_compra(conn: Conn, compra_id: UUID) -> DictRow | None:
    """Bloquea la compra hasta el fin de la transacción: dos recepciones a la vez se ordenan."""
    cur = await conn.execute(
        "select id, codigo, estado from public.compras where id = %s for update", (compra_id,)
    )
    return await cur.fetchone()


async def items_de_compra(conn: Conn, compra_id: UUID) -> list[DictRow]:
    cur = await conn.execute(
        "select ci.material_id, m.nombre, m.unidad, ci.cantidad, ci.cantidad_recibida "
        "from public.compra_items ci join public.materiales m on m.id = ci.material_id "
        "where ci.compra_id = %s",
        (compra_id,),
    )
    return await cur.fetchall()


async def insertar_recepcion(
    conn: Conn,
    compra_id: UUID,
    items: Sequence[tuple[UUID, Decimal]],
    observacion: str | None,
    creado_por: UUID,
) -> UUID:
    cur = await conn.execute(
        "insert into public.recepciones (compra_id, observacion, creado_por) "
        "values (%s, %s, %s) returning id",
        (compra_id, observacion, creado_por),
    )
    fila = await cur.fetchone()
    assert fila is not None
    await conn.execute(
        "insert into public.recepcion_items (recepcion_id, material_id, cantidad) "
        "select %(rec)s, i.material_id, i.cantidad "
        "from unnest(%(mats)s::uuid[], %(cants)s::numeric[]) as i (material_id, cantidad)",
        {"rec": fila["id"], "mats": [i[0] for i in items], "cants": [i[1] for i in items]},
    )
    return fila["id"]


async def sumar_recibido(conn: Conn, compra_id: UUID, material_id: UUID, cantidad: Decimal) -> None:
    await conn.execute(
        "update public.compra_items set cantidad_recibida = cantidad_recibida + %s "
        "where compra_id = %s and material_id = %s",
        (cantidad, compra_id, material_id),
    )


async def actualizar_estado(conn: Conn, compra_id: UUID) -> str:
    """BR-007: RECIBIDA si todo ítem llegó a lo pedido; si no, PARCIAL (ya hubo recepción)."""
    cur = await conn.execute(
        "update public.compras c set estado = case "
        "  when not exists (select 1 from public.compra_items ci "
        "                   where ci.compra_id = c.id and ci.cantidad_recibida < ci.cantidad) "
        "  then 'RECIBIDA'::public.estado_compra else 'PARCIAL'::public.estado_compra end "
        "where c.id = %s returning c.estado",
        (compra_id,),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return str(fila["estado"])
