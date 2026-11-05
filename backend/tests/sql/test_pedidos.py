"""Pedidos en la base: BR-020 (clasificación solo Administrador), escritura solo FastAPI,
ventas solo Administrador y Realtime de comandas y pedidos."""

import httpx
import psycopg
import pytest

from tests.conftest import Conn, CrearUsuario, cliente_rest, como_usuario

CLIENTE = "20000000-0000-4000-8000-000000000001"  # minorista del seed


async def test_br020_trabajador_no_cambia_la_clasificacion(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    with pytest.raises(psycopg.errors.InsufficientPrivilege, match="clasificación"):
        async with db_conn.transaction():
            await como_usuario(db_conn, trabajador)
            await db_conn.execute(
                "update public.clientes set tipo = 'MAYORISTA' where id = %s", (CLIENTE,)
            )


async def test_br020_trabajador_si_edita_otros_datos_y_crea_minoristas(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    async with db_conn.transaction():
        await como_usuario(db_conn, trabajador)
        cur = await db_conn.execute(
            "update public.clientes set direccion = 'Otra 123' where id = %s", (CLIENTE,)
        )
        assert cur.rowcount == 1
        await db_conn.execute(
            "insert into public.clientes (nombre, telefono) values ('Nuevo', '+51900000001')"
        )
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, trabajador)
            await db_conn.execute(
                "insert into public.clientes (nombre, tipo) values ('Mayor', 'MAYORISTA')"
            )


async def test_br020_admin_si_clasifica(db_conn: Conn, crear_usuario: CrearUsuario) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    async with db_conn.transaction():
        await como_usuario(db_conn, admin)
        cur = await db_conn.execute(
            "update public.clientes set tipo = 'MAYORISTA' where id = %s", (CLIENTE,)
        )
        assert cur.rowcount == 1


async def test_telefono_en_formato_peruano(db_conn: Conn) -> None:
    with pytest.raises(psycopg.errors.CheckViolation):
        async with db_conn.transaction():
            await db_conn.execute(
                "insert into public.clientes (nombre, telefono) values ('X', '987654321')"
            )


@pytest.mark.parametrize(
    "sentencia",
    [
        "insert into public.pedidos (origen) values ('MANUAL')",
        "update public.pedidos set saldo = 0",
        "update public.comandas set estado = 'LISTA'",
        "insert into public.pagos (pedido_id, monto, medio, creado_por) "
        "select id, 1, 'EFECTIVO', %(uid)s from public.pedidos limit 1",
        "delete from public.pedido_items",
    ],
)
@pytest.mark.parametrize("rol", ["ADMINISTRADOR", "TRABAJADOR"])
async def test_pedidos_y_comandas_no_se_escriben_desde_el_navegador(
    db_conn: Conn, crear_usuario: CrearUsuario, sentencia: str, rol: str
) -> None:
    uid = await crear_usuario(rol=rol)
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, uid)
            await db_conn.execute(sentencia, {"uid": uid})


async def test_comandas_y_pedidos_en_realtime(db_conn: Conn) -> None:
    cur = await db_conn.execute(
        "select tablename from pg_publication_tables where pubname = 'supabase_realtime' "
        "and schemaname = 'public' order by tablename"
    )
    tablas = {f["tablename"] for f in await cur.fetchall()}
    assert {"comandas", "pedidos"} <= tablas


# ── Con el token real del Trabajador del seed (como el navegador) ───────────────────────────


@pytest.fixture
def rest_trabajador(token_trabajador_real: str) -> httpx.Client:
    return cliente_rest(token_trabajador_real)


def test_br020_rest_trabajador_no_cambia_la_clasificacion(rest_trabajador: httpx.Client) -> None:
    filtro = {"id": f"eq.{CLIENTE}"}
    antes = rest_trabajador.get("/clientes", params={**filtro, "select": "tipo"}).json()
    res = rest_trabajador.patch("/clientes", params=filtro, json={"tipo": "MAYORISTA"})
    assert res.status_code in (401, 403)
    assert res.json()["code"] == "42501"
    assert rest_trabajador.get("/clientes", params={**filtro, "select": "tipo"}).json() == antes


def test_rest_trabajador_no_ve_ventas(rest_trabajador: httpx.Client) -> None:
    assert rest_trabajador.get("/ventas", params={"select": "*"}).json() == []
    assert rest_trabajador.get("/pedidos", params={"select": "id", "limit": 1}).json() != []
