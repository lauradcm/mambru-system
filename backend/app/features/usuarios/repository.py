from typing import Any
from uuid import UUID

from psycopg import AsyncConnection, sql
from psycopg.rows import DictRow

_COLUMNAS = sql.SQL("id, nombre, correo, rol, activo")


async def obtener_perfil(conn: AsyncConnection[DictRow], perfil_id: UUID) -> DictRow | None:
    cur = await conn.execute(
        sql.SQL("select {} from public.perfiles where id = %(id)s").format(_COLUMNAS),
        {"id": perfil_id},
    )
    return await cur.fetchone()


async def actualizar_perfil(
    conn: AsyncConnection[DictRow], perfil_id: UUID, cambios: dict[str, Any]
) -> DictRow | None:
    # Solo columnas permitidas; los nombres van como identificadores, los valores como parámetros.
    asignaciones = sql.SQL(", ").join(
        sql.SQL("{} = {}").format(sql.Identifier(col), sql.Placeholder(col))
        for col in cambios
        if col in {"rol", "activo"}
    )
    cur = await conn.execute(
        sql.SQL("update public.perfiles set {} where id = %(id)s returning {}").format(
            asignaciones, _COLUMNAS
        ),
        {**cambios, "id": perfil_id},
    )
    return await cur.fetchone()
