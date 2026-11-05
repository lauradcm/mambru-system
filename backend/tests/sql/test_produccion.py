"""Producción en la base: lotes, consumos y mermas solo los escribe FastAPI; metas solo el
Administrador; invariantes del lote (origen y pedido, diferencia generada)."""

import psycopg
import pytest

from tests.conftest import Conn, CrearUsuario, como_usuario

BOLSA = "c0000000-0000-4000-8000-000000000001"
KRAFT = "b0000000-0000-4000-8000-000000000003"


async def _lote(conn: Conn, creado_por: object, **extra: object) -> dict[str, object]:
    columnas = {"producto_id": BOLSA, "origen": "STOCK", "cantidad_planificada": 100, **extra}
    nombres = ", ".join(columnas)
    valores = ", ".join(f"%({k})s" for k in columnas)
    cur = await conn.execute(
        f"insert into public.lotes ({nombres}, creado_por) values ({valores}, %(uid)s) "
        "returning numero, diferencia",
        {**columnas, "uid": creado_por},
    )
    fila = await cur.fetchone()
    assert fila is not None
    return dict(fila)


@pytest.mark.parametrize(
    "sentencia",
    [
        "insert into public.lotes (producto_id, origen, cantidad_planificada, creado_por) "
        "values (%(bolsa)s, 'STOCK', 1, %(uid)s)",
        "update public.lotes set estado = 'TERMINADO'",
        "insert into public.mermas (tipo_item, material_id, cantidad, causa, creado_por) "
        "values ('MATERIAL', %(kraft)s, 1, 'x', %(uid)s)",
        "update public.lote_consumos set cantidad_real = 0",
    ],
)
@pytest.mark.parametrize("rol", ["ADMINISTRADOR", "TRABAJADOR"])
async def test_lotes_y_mermas_no_se_escriben_desde_el_navegador(
    db_conn: Conn, crear_usuario: CrearUsuario, sentencia: str, rol: str
) -> None:
    uid = await crear_usuario(rol=rol)
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, uid)
            await db_conn.execute(sentencia, {"bolsa": BOLSA, "kraft": KRAFT, "uid": uid})


async def test_br019_admin_gestiona_metas_y_trabajador_solo_las_lee(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    trabajador = await crear_usuario(rol="TRABAJADOR")
    sql = (
        "insert into public.metas_produccion (producto_id, periodo, cantidad, vigente_desde) "
        "values (%s, 'DIARIA', 10, '2030-01-01')"
    )
    async with db_conn.transaction():
        await como_usuario(db_conn, admin)
        await db_conn.execute(sql, (BOLSA,))
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        async with db_conn.transaction():
            await como_usuario(db_conn, trabajador)
            await db_conn.execute(sql.replace("2030", "2031"), (BOLSA,))
    async with db_conn.transaction():
        await como_usuario(db_conn, trabajador)
        cur = await db_conn.execute("select count(*) as n from public.metas_produccion")
        fila = await cur.fetchone()
        assert fila is not None and fila["n"] > 0


async def test_br014_numero_correlativo_y_diferencia_generada(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    uid = await crear_usuario()
    primero = await _lote(db_conn, uid)
    segundo = await _lote(db_conn, uid)
    assert str(primero["numero"]).startswith("LOT-")
    assert int(str(segundo["numero"])[4:]) == int(str(primero["numero"])[4:]) + 1
    assert primero["diferencia"] is None
    cur = await db_conn.execute(
        "update public.lotes set cantidad_producida = 95, estado = 'TERMINADO', "
        "terminado_en = now() where numero = %s returning diferencia",
        (primero["numero"],),
    )
    fila = await cur.fetchone()
    assert fila is not None and fila["diferencia"] == 5


@pytest.mark.parametrize(
    "extra",
    [
        {"origen": "PEDIDO"},  # pedido sin pedido_id
        {"pedido_id": "00000000-0000-4000-8000-000000000001"},  # stock con pedido_id
        {"estado": "TERMINADO"},  # terminado sin producido ni fecha
    ],
)
async def test_invariantes_del_lote(
    db_conn: Conn, crear_usuario: CrearUsuario, extra: dict[str, object]
) -> None:
    uid = await crear_usuario()
    with pytest.raises(psycopg.errors.CheckViolation):
        async with db_conn.transaction():
            await _lote(db_conn, uid, **extra)


async def test_br017_merma_sin_causa_la_rechaza_la_base(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    uid = await crear_usuario()
    with pytest.raises(psycopg.errors.CheckViolation):
        async with db_conn.transaction():
            await db_conn.execute(
                "insert into public.mermas (tipo_item, material_id, cantidad, causa, creado_por) "
                "values ('MATERIAL', %s, 1, '  ', %s)",
                (KRAFT, uid),
            )
