"""SQL de los borradores que crea el webhook de WhatsApp (CUS-22). Sin reglas."""

from datetime import timedelta
from uuid import UUID

from app.features.pedidos.repository import Conn


async def cliente_por_telefono(conn: Conn, telefono: str) -> UUID | None:
    cur = await conn.execute("select id from public.clientes where telefono = %s", (telefono,))
    fila = await cur.fetchone()
    return fila["id"] if fila else None


async def insertar_borrador_whatsapp(conn: Conn, cliente_id: UUID | None, texto: str) -> UUID:
    # Sin creado_por: lo crea el webhook, no un usuario.
    cur = await conn.execute(
        "insert into public.pedidos (cliente_id, origen, texto_original) "
        "values (%s, 'WHATSAPP', %s) returning id",
        (cliente_id, texto),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila["id"]


async def agregar_texto(conn: Conn, pedido_id: UUID, linea: str, ventana: timedelta) -> bool:
    """Agrega la línea si el pedido sigue siendo un borrador de WhatsApp dentro de la ventana."""
    cur = await conn.execute(
        "update public.pedidos "
        "set texto_original = coalesce(texto_original || E'\\n', '') || %s "
        "where id = %s and estado = 'BORRADOR' and origen = 'WHATSAPP' "
        "and creado_en > now() - %s::interval",
        (linea, pedido_id, ventana),
    )
    return cur.rowcount == 1
