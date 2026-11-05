"""Reglas en la base (BR-002, BR-005 por privilegios de columna)."""

import json
from uuid import UUID, uuid4

import psycopg
import pytest

from tests.conftest import Conn, CrearUsuario


async def _insertar_auth_user(conn: Conn, meta: dict[str, str]) -> UUID:
    uid = uuid4()
    await conn.execute(
        "insert into auth.users (id, email, raw_user_meta_data) values (%s, %s, %s)",
        (uid, f"{uid}@prueba.test", json.dumps(meta)),
    )
    return uid


@pytest.mark.parametrize("auto_activo", [True, False])
async def test_br002_usuario_nuevo_crea_perfil_trabajador(db_conn: Conn, auto_activo: bool) -> None:
    await db_conn.execute("update public.app_config set registro_auto_activo = %s", (auto_activo,))
    # Aunque intente elegir rol en los metadatos, el trigger siempre crea TRABAJADOR.
    uid = await _insertar_auth_user(db_conn, {"nombre": "Nueva", "rol": "ADMINISTRADOR"})
    cur = await db_conn.execute(
        "select nombre, rol, activo from public.perfiles where id = %s", (uid,)
    )
    assert await cur.fetchone() == {"nombre": "Nueva", "rol": "TRABAJADOR", "activo": auto_activo}


async def _como_usuario(conn: Conn, uid: UUID) -> None:
    await conn.execute("set local role authenticated")
    await conn.execute(
        "select set_config('request.jwt.claims', %s, true)",
        (json.dumps({"sub": str(uid), "role": "authenticated"}),),
    )


async def test_br005_trabajador_no_puede_actualizar_su_rol(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    uid = await crear_usuario(rol="TRABAJADOR")
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await _como_usuario(db_conn, uid)
            await db_conn.execute(
                "update public.perfiles set rol = 'ADMINISTRADOR' where id = %s", (uid,)
            )


async def test_trabajador_puede_actualizar_su_nombre(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    uid = await crear_usuario(rol="TRABAJADOR")
    async with db_conn.transaction():
        await _como_usuario(db_conn, uid)
        cur = await db_conn.execute(
            "update public.perfiles set nombre = 'Nombre nuevo' where id = %s", (uid,)
        )
        assert cur.rowcount == 1
