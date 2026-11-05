"""SQL de mensajes_whatsapp. Sin reglas: el service decide."""

from uuid import UUID

from psycopg import AsyncConnection
from psycopg.rows import DictRow

Conn = AsyncConnection[DictRow]


async def insertar_mensaje(
    conn: Conn, wa_message_id: str, telefono: str, texto: str
) -> UUID | None:
    """None si el identificador ya estaba (BR-021). clock_timestamp: orden real de llegada."""
    cur = await conn.execute(
        "insert into public.mensajes_whatsapp (wa_message_id, telefono, texto, recibido_en) "
        "values (%s, %s, %s, clock_timestamp()) "
        "on conflict (wa_message_id) do nothing returning id",
        (wa_message_id, telefono, texto),
    )
    fila = await cur.fetchone()
    return fila["id"] if fila else None


async def bloquear_telefono(conn: Conn, telefono: str) -> None:
    """Serializa los mensajes de un mismo número hasta el fin de la transacción."""
    await conn.execute("select pg_advisory_xact_lock(hashtext(%s))", (f"whatsapp:{telefono}",))


async def ultimo_pedido(conn: Conn, telefono: str) -> UUID | None:
    cur = await conn.execute(
        "select pedido_id from public.mensajes_whatsapp "
        "where telefono = %s and pedido_id is not null "
        "order by recibido_en desc limit 1",
        (telefono,),
    )
    fila = await cur.fetchone()
    return fila["pedido_id"] if fila else None


async def enlazar(conn: Conn, mensaje_id: UUID, pedido_id: UUID) -> None:
    await conn.execute(
        "update public.mensajes_whatsapp set pedido_id = %s where id = %s", (pedido_id, mensaje_id)
    )
