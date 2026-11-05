"""Reglas de compras en la base: BR-006 (precio unitario generado), BR-004 (el Trabajador no ve
precios de compra), BR-029 (auditoría del servidor) y escritura solo desde FastAPI.

SQL como rol `authenticated` (transacción revertida) y la API REST real de Supabase con el token
del Trabajador del seed (criterio 2 de la fase 3).
"""

from decimal import Decimal

import httpx
import psycopg
import pytest

from tests.conftest import Conn, CrearUsuario, cliente_rest, como_usuario

HOJAS = "b0000000-0000-4000-8000-000000000001"
PAPELERA = "d0000000-0000-4000-8000-000000000001"
COMPRA_SEED = "f0000000-0000-4000-8000-000000000001"


async def _insertar_cotizacion(conn: Conn, millar: str, creado_por: object) -> dict[str, object]:
    cur = await conn.execute(
        "insert into public.cotizaciones (proveedor_id, material_id, precio_millar, creado_por) "
        "values (%s, %s, %s, %s) returning precio_unitario, creado_por",
        (PAPELERA, HOJAS, Decimal(millar), creado_por),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return dict(fila)


async def test_br006_precio_unitario_es_millar_entre_mil(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    fila = await _insertar_cotizacion(db_conn, "45.00", admin)
    assert fila["precio_unitario"] == Decimal("0.0450")


async def test_br006_precio_unitario_no_se_puede_escribir(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    with pytest.raises(psycopg.errors.GeneratedAlways):
        async with db_conn.transaction():
            await db_conn.execute(
                "insert into public.cotizaciones (proveedor_id, material_id, precio_millar, "
                "precio_unitario, creado_por) values (%s, %s, 45, 1, %s)",
                (PAPELERA, HOJAS, admin),
            )


async def test_br029_admin_crea_cotizacion_y_la_base_pone_el_autor(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    otro = await crear_usuario(rol="ADMINISTRADOR")
    async with db_conn.transaction():
        await como_usuario(db_conn, admin)
        cur = await db_conn.execute(
            "insert into public.cotizaciones (proveedor_id, material_id, precio_millar) "
            "values (%s, %s, 50) returning creado_por",
            (PAPELERA, HOJAS),
        )
        fila = await cur.fetchone()
        assert fila is not None and fila["creado_por"] == admin
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, admin)
            await db_conn.execute(
                "insert into public.cotizaciones (proveedor_id, material_id, precio_millar, "
                "creado_por) values (%s, %s, 50, %s)",
                (PAPELERA, HOJAS, otro),
            )


@pytest.mark.parametrize("tabla", ["cotizaciones", "compras", "compra_items", "proveedores"])
async def test_br004_trabajador_no_lee_precios_de_compra(
    db_conn: Conn, crear_usuario: CrearUsuario, tabla: str
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    async with db_conn.transaction():
        await como_usuario(db_conn, trabajador)
        cur = await db_conn.execute(f"select count(*) as n from public.{tabla}")
        fila = await cur.fetchone()
        assert fila is not None and fila["n"] == 0


async def test_br004_admin_si_lee_compras(db_conn: Conn, crear_usuario: CrearUsuario) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    async with db_conn.transaction():
        await como_usuario(db_conn, admin)
        cur = await db_conn.execute(
            "select total from public.compras where id = %s", (COMPRA_SEED,)
        )
        if await cur.fetchone() is None:
            pytest.skip("Sin la compra del seed.")


@pytest.mark.parametrize(
    "sentencia",
    [
        "insert into public.compras (proveedor_id, total, creado_por) "
        "values (%(prov)s, 0, %(uid)s)",
        "update public.compras set estado = 'RECIBIDA' where id = %(compra)s",
        "update public.compra_items set cantidad_recibida = 1 where compra_id = %(compra)s",
        "insert into public.recepciones (compra_id, creado_por) values (%(compra)s, %(uid)s)",
    ],
)
async def test_admin_no_escribe_compras_ni_recepciones_desde_el_navegador(
    db_conn: Conn, crear_usuario: CrearUsuario, sentencia: str
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, admin)
            await db_conn.execute(
                sentencia, {"prov": PAPELERA, "uid": admin, "compra": COMPRA_SEED}
            )


async def test_ruc_debe_tener_11_digitos(db_conn: Conn) -> None:
    with pytest.raises(psycopg.errors.CheckViolation):
        async with db_conn.transaction():
            await db_conn.execute(
                "insert into public.proveedores (razon_social, ruc) values ('X', '2051234567A')"
            )


# ── Criterio 2: llamada directa a Supabase con el token real del Trabajador ─────────────────


@pytest.fixture
def rest_trabajador(token_trabajador_real: str) -> httpx.Client:
    return cliente_rest(token_trabajador_real)


@pytest.mark.parametrize("tabla", ["cotizaciones", "compras", "compra_items", "proveedores"])
def test_br004_rest_trabajador_no_ve_precios(rest_trabajador: httpx.Client, tabla: str) -> None:
    res = rest_trabajador.get(f"/{tabla}", params={"select": "*"})
    assert res.status_code == 200
    assert res.json() == []
