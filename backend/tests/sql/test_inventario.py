"""Reglas de inventario en la base: BR-010 (movimientos inmutables), BR-013 (stock solo servidor).

Dos niveles: SQL como rol `authenticated` (transacción revertida) y la API REST real de
Supabase con el token del Administrador del seed (criterio 3 de la fase 2).
"""

from uuid import UUID

import httpx
import psycopg
import pytest

from app.core.config import get_settings
from tests.conftest import Conn, CrearUsuario, como_usuario

HOJAS = "b0000000-0000-4000-8000-000000000001"  # material del seed


async def _primer_movimiento(conn: Conn) -> UUID:
    cur = await conn.execute("select id from public.movimientos_inventario limit 1")
    fila = await cur.fetchone()
    if fila is None:
        pytest.skip("Sin movimientos en la base (falta el seed).")
    return fila["id"]


@pytest.mark.parametrize(
    "sentencia",
    [
        "update public.materiales set stock_actual = 99999 where id = %(id)s",
        "update public.productos set stock_reservado = 1",
        "update public.productos set lotes_desde_cambio_diseno = 0",
        "insert into public.materiales (codigo, nombre, unidad, stock_actual) "
        "values ('X-1', 'X', 'u', 10)",
    ],
)
async def test_br013_admin_no_puede_escribir_columnas_de_stock(
    db_conn: Conn, crear_usuario: CrearUsuario, sentencia: str
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, admin)
            await db_conn.execute(sentencia, {"id": HOJAS})


async def test_br013_admin_si_edita_el_catalogo(db_conn: Conn, crear_usuario: CrearUsuario) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    async with db_conn.transaction():
        await como_usuario(db_conn, admin)
        cur = await db_conn.execute(
            "update public.materiales set stock_minimo = 2001 where id = %s", (HOJAS,)
        )
        assert cur.rowcount == 1


async def test_trabajador_no_edita_el_catalogo(db_conn: Conn, crear_usuario: CrearUsuario) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    async with db_conn.transaction():
        await como_usuario(db_conn, trabajador)
        cur = await db_conn.execute(
            "update public.materiales set stock_minimo = 1 where id = %s", (HOJAS,)
        )
        assert cur.rowcount == 0  # la RLS no le deja ver la fila para actualizarla


@pytest.mark.parametrize(
    "sentencia",
    [
        "update public.movimientos_inventario set cantidad = 1 where id = %(id)s",
        "delete from public.movimientos_inventario where id = %(id)s",
        "insert into public.movimientos_inventario (tipo_item, material_id, tipo, cantidad, "
        "stock_resultante, origen, creado_por) select 'MATERIAL', material_id, 'ENTRADA', 1, 1, "
        "'AJUSTE', creado_por from public.movimientos_inventario where id = %(id)s",
    ],
)
async def test_br010_admin_no_puede_escribir_movimientos(
    db_conn: Conn, crear_usuario: CrearUsuario, sentencia: str
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    movimiento = await _primer_movimiento(db_conn)
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, admin)
            await db_conn.execute(sentencia, {"id": movimiento})


async def test_br010_ajuste_sin_motivo_lo_rechaza_la_base(db_conn: Conn) -> None:
    with pytest.raises(psycopg.errors.CheckViolation):
        async with db_conn.transaction():
            await db_conn.execute(
                "insert into public.movimientos_inventario (tipo_item, material_id, tipo, "
                "cantidad, stock_resultante, motivo, origen, creado_por) "
                "values ('MATERIAL', %s, 'AJUSTE', 1, 1, '  ', 'AJUSTE', "
                "'a0000000-0000-4000-8000-000000000001')",
                (HOJAS,),
            )


async def test_br012_alerta_solo_puede_marcarse_leida(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    await db_conn.execute(
        "insert into public.alertas (tipo, ref_id, mensaje) values ('STOCK_MINIMO', %s, 'x')",
        (trabajador,),
    )
    async with db_conn.transaction():
        await como_usuario(db_conn, trabajador)
        cur = await db_conn.execute(
            "update public.alertas set leida = true where ref_id = %s", (trabajador,)
        )
        assert cur.rowcount == 1
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, trabajador)
            await db_conn.execute("update public.alertas set mensaje = 'otro'")


# ── Criterio 3: llamada directa a Supabase con el token real del Administrador ──────────────


@pytest.fixture
def rest(token_admin_real: str) -> httpx.Client:
    settings = get_settings()
    if not settings.supabase_publishable_key:
        pytest.skip("Sin SUPABASE_PUBLISHABLE_KEY: integración REST omitida.")
    return httpx.Client(
        base_url=f"{settings.supabase_url}/rest/v1",
        headers={
            "apikey": settings.supabase_publishable_key,
            "Authorization": f"Bearer {token_admin_real}",
        },
    )


def test_br013_rest_admin_no_puede_escribir_stock_actual(rest: httpx.Client) -> None:
    antes = rest.get("/materiales", params={"id": f"eq.{HOJAS}", "select": "stock_actual"})
    res = rest.patch("/materiales", params={"id": f"eq.{HOJAS}"}, json={"stock_actual": 99999})
    assert res.status_code in (401, 403)
    assert res.json()["code"] == "42501"
    despues = rest.get("/materiales", params={"id": f"eq.{HOJAS}", "select": "stock_actual"})
    assert despues.json() == antes.json()


def test_br010_rest_admin_no_puede_editar_ni_borrar_movimientos(rest: httpx.Client) -> None:
    movimientos = rest.get("/movimientos_inventario", params={"select": "id", "limit": 1}).json()
    if not movimientos:
        pytest.skip("Sin movimientos en la base (falta el seed).")
    filtro = {"id": f"eq.{movimientos[0]['id']}"}
    editar = rest.patch("/movimientos_inventario", params=filtro, json={"cantidad": 1})
    borrar = rest.delete("/movimientos_inventario", params=filtro)
    for res in (editar, borrar):
        assert res.status_code in (401, 403)
        assert res.json()["code"] == "42501"
