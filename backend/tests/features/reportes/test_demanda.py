"""GET /demanda/{producto_id}: promedio móvil de 3 meses (BR-031)."""

from datetime import date, datetime
from decimal import Decimal
from uuid import uuid4

from httpx import AsyncClient

from app.features.reportes.demanda import demanda, promedio_movil, sumar_meses
from app.features.reportes.periodos import LIMA
from tests.conftest import Conn, auth
from tests.features.inventario.conftest import CrearItem
from tests.features.reportes.conftest import insertar_venta

# Mayo de 2019: los meses completos anteriores son febrero, marzo y abril.
AHORA = datetime(2019, 5, 15, 12, tzinfo=LIMA)


def test_br031_100_120_140_estima_120() -> None:
    assert promedio_movil([Decimal(100), Decimal(120), Decimal(140)]) == Decimal(120)


def test_br031_usa_solo_los_ultimos_3_meses_y_los_vacios_cuentan_0() -> None:
    assert promedio_movil([Decimal(900), Decimal(0), Decimal(30), Decimal(60)]) == Decimal(30)


def test_sumar_meses_cruza_el_anio() -> None:
    assert sumar_meses(date(2019, 1, 1), -1) == date(2018, 12, 1)
    assert sumar_meses(date(2019, 11, 1), 3) == date(2020, 2, 1)


async def test_br031_demanda_con_datos_fijos(db_conn: Conn, crear_producto: CrearItem) -> None:
    producto = await crear_producto()
    for fecha, cantidad in (
        (date(2019, 2, 3), "60"),
        (date(2019, 2, 20), "40"),  # febrero: 100
        (date(2019, 3, 10), "120"),
        (date(2019, 4, 30), "140"),
        (date(2019, 5, 2), "999"),  # mes en curso: no entra al histórico
    ):
        await insertar_venta(db_conn, producto, fecha, cantidad)
    await db_conn.execute(
        "insert into public.metas_produccion (producto_id, periodo, cantidad, vigente_desde) "
        "values (%s, 'MENSUAL', 150, '2019-01-01')",
        (producto,),
    )

    d = await demanda(producto, meses=4, ahora=AHORA)
    assert [(p.mes, p.venta) for p in d.historico] == [
        ("2019-01", 0),
        ("2019-02", 100),
        ("2019-03", 120),
        ("2019-04", 140),
    ]
    assert d.estimado[-1].mes == "2019-05"
    assert d.estimado[-1].venta == 120
    # La primera venta es de febrero: abril aún no tiene 3 meses de historia y no se estima.
    assert [p.mes for p in d.estimado] == ["2019-05"]
    assert d.meta == 150


async def test_br031_meses_sin_ventas_despues_de_la_primera_cuentan_0(
    db_conn: Conn, crear_producto: CrearItem
) -> None:
    producto = await crear_producto()
    await insertar_venta(db_conn, producto, date(2018, 12, 5), "90")
    await insertar_venta(db_conn, producto, date(2019, 3, 5), "30")
    d = await demanda(producto, meses=6, ahora=AHORA)
    estimado = {p.mes: p.venta for p in d.estimado}
    assert estimado["2019-03"] == 30  # (dic 90 + ene 0 + feb 0) / 3
    assert estimado["2019-05"] == 10  # (feb 0 + mar 30 + abr 0) / 3
    assert "2019-02" not in estimado


async def test_producto_inexistente_404(client: AsyncClient, token_admin: str) -> None:
    res = await client.get(f"/api/v1/demanda/{uuid4()}", headers=auth(token_admin))
    assert res.status_code == 404


async def test_meses_fuera_de_rango_422(client: AsyncClient, token_admin: str) -> None:
    res = await client.get(f"/api/v1/demanda/{uuid4()}?meses=1", headers=auth(token_admin))
    assert res.status_code == 422
