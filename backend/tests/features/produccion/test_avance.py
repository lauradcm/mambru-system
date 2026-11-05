"""GET /produccion/avance: BR-019 (producido del periodo ÷ meta vigente), en hora de Lima."""

from datetime import datetime
from decimal import Decimal
from uuid import UUID

import pytest
from httpx import AsyncClient

from app.features.produccion.avance import LIMA, avance, rango_del_periodo
from app.features.produccion.schemas import Periodo
from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import CrearItem

# Domingo 15 de noviembre de 2026, mediodía en Lima.
AHORA = datetime(2026, 11, 15, 12, 0, tzinfo=LIMA)


def _lima(*partes: int) -> datetime:
    return datetime(*partes, tzinfo=LIMA)  # type: ignore[arg-type,misc]


@pytest.mark.parametrize(
    ("periodo", "desde", "hasta"),
    [
        (Periodo.DIARIA, _lima(2026, 11, 15), _lima(2026, 11, 16)),
        (Periodo.SEMANAL, _lima(2026, 11, 9), _lima(2026, 11, 16)),  # lunes a domingo
        (Periodo.MENSUAL, _lima(2026, 11, 1), _lima(2026, 12, 1)),
    ],
)
def test_br019_periodos_en_hora_de_lima(periodo: Periodo, desde: datetime, hasta: datetime) -> None:
    assert rango_del_periodo(periodo, AHORA)[:2] == (desde, hasta)


def test_br019_hoy_es_el_dia_de_lima_no_el_de_utc() -> None:
    # 2026-12-01 03:00 UTC todavía es 30 de noviembre en Lima (UTC-5).
    utc = datetime.fromisoformat("2026-12-01T03:00:00+00:00")
    assert rango_del_periodo(Periodo.MENSUAL, utc)[0] == _lima(2026, 11, 1)


async def _lote_terminado(conn: Conn, producto: UUID, uid: UUID, n: str, fin: datetime) -> None:
    await conn.execute(
        "insert into public.lotes (producto_id, origen, cantidad_planificada, cantidad_producida, "
        "estado, terminado_en, creado_por) values (%s, 'STOCK', %s, %s, 'TERMINADO', %s, %s)",
        (producto, Decimal(n), Decimal(n), fin, uid),
    )


async def test_br019_avance_mensual_con_datos_fijos(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_producto: CrearItem
) -> None:
    uid = await crear_usuario()
    producto = await crear_producto(nombre="Producto de avance")
    for cantidad, vigente in (("400", "2026-01-01"), ("500", "2026-11-01"), ("1000", "2026-12-01")):
        await db_conn.execute(
            "insert into public.metas_produccion (producto_id, periodo, cantidad, vigente_desde) "
            "values (%s, 'MENSUAL', %s, %s)",
            (producto, Decimal(cantidad), vigente),
        )
    await _lote_terminado(db_conn, producto, uid, "150", _lima(2026, 11, 1, 0, 30))  # cuenta
    await _lote_terminado(db_conn, producto, uid, "100", _lima(2026, 11, 14, 18))  # cuenta
    await _lote_terminado(db_conn, producto, uid, "70", _lima(2026, 10, 31, 23, 30))  # mes anterior
    await db_conn.execute(  # en proceso: no cuenta
        "insert into public.lotes (producto_id, origen, cantidad_planificada, creado_por) "
        "values (%s, 'STOCK', 999, %s)",
        (producto, uid),
    )

    filas = {f.producto_id: f for f in await avance(Periodo.MENSUAL, AHORA)}
    mio = filas[producto]
    # (150 + 100) ÷ 500 (la meta vigente más reciente, no la futura de diciembre) = 50 %
    assert (mio.producido, mio.meta, mio.porcentaje) == (250, 500, Decimal("50.0"))


async def test_br019_producto_sin_meta_no_tiene_porcentaje(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_producto: CrearItem
) -> None:
    uid = await crear_usuario()
    producto = await crear_producto(nombre="Sin meta")
    await _lote_terminado(db_conn, producto, uid, "10", _lima(2026, 11, 15, 9))
    mio = {f.producto_id: f for f in await avance(Periodo.DIARIA, AHORA)}[producto]
    assert (mio.producido, mio.meta, mio.porcentaje) == (10, None, None)


async def test_avance_solo_administrador(
    client: AsyncClient, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    admin = await crear_usuario(rol="ADMINISTRADOR")
    ruta = "/api/v1/produccion/avance"
    res = await client.get(
        ruta, params={"periodo": "MENSUAL"}, headers=auth(crear_token(trabajador))
    )
    assert res.status_code == 403
    res = await client.get(ruta, params={"periodo": "MENSUAL"}, headers=auth(crear_token(admin)))
    assert res.status_code == 200, res.text
    assert isinstance(res.json(), list)
    res = await client.get(ruta, params={"periodo": "ANUAL"}, headers=auth(crear_token(admin)))
    assert res.status_code == 422
