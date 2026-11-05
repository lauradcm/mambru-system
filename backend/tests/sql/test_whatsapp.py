"""mensajes_whatsapp en la base: el navegador solo lee (BR-021: solo escribe el webhook)."""

import psycopg
import pytest

from tests.conftest import Conn, CrearUsuario, como_usuario


async def test_br021_trabajador_lee_pero_no_escribe_mensajes(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    async with db_conn.transaction():
        await como_usuario(db_conn, trabajador)
        await db_conn.execute("select id, texto from public.mensajes_whatsapp limit 1")
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, trabajador)
            await db_conn.execute(
                "insert into public.mensajes_whatsapp (wa_message_id, telefono) "
                "values ('wamid.x', '+51900000000')"
            )


async def test_br021_wa_message_id_es_unico(db_conn: Conn) -> None:
    await db_conn.execute(
        "insert into public.mensajes_whatsapp (wa_message_id, telefono) values ('wamid.u', '+1')"
    )
    with pytest.raises(psycopg.errors.UniqueViolation):
        async with db_conn.transaction():
            await db_conn.execute(
                "insert into public.mensajes_whatsapp (wa_message_id, telefono) "
                "values ('wamid.u', '+1')"
            )
