"""Periodos de los reportes: valores por defecto, comparación y agrupación."""

from datetime import date, datetime
from decimal import Decimal

import pytest

from app.core.errors import ReglaNegocio
from app.features.reportes.periodos import LIMA, Rango, rangos, serie_comparada, variacion

AHORA = datetime(2026, 11, 15, 12, tzinfo=LIMA)


def test_por_defecto_mes_en_curso_frente_al_periodo_anterior_de_igual_duracion() -> None:
    actual, anterior = rangos(None, None, None, None, AHORA)
    assert actual == Rango(date(2026, 11, 1), date(2026, 11, 15))
    assert anterior == Rango(date(2026, 10, 17), date(2026, 10, 31))


def test_hoy_es_el_dia_de_lima() -> None:
    # 2026-12-01 03:00 UTC todavía es 30 de noviembre en Lima.
    actual, _ = rangos(None, None, None, None, datetime.fromisoformat("2026-12-01T03:00:00+00:00"))
    assert actual.hasta == date(2026, 11, 30)


def test_periodo_de_comparacion_elegido() -> None:
    _, anterior = rangos(
        date(2026, 10, 1), date(2026, 10, 31), date(2025, 10, 1), date(2025, 10, 31), AHORA
    )
    assert anterior == Rango(date(2025, 10, 1), date(2025, 10, 31))


@pytest.mark.parametrize(
    "fechas",
    [
        (date(2026, 11, 2), date(2026, 11, 1), None, None),
        (None, None, date(2026, 1, 1), None),
        (None, None, date(2026, 1, 2), date(2026, 1, 1)),
    ],
)
def test_fechas_invalidas_400(fechas: tuple[date | None, ...]) -> None:
    with pytest.raises(ReglaNegocio):
        rangos(*fechas, ahora=AHORA)  # type: ignore[arg-type]


def test_serie_alinea_dia_1_con_dia_1() -> None:
    a = Rango(date(2026, 11, 1), date(2026, 11, 3))
    b = Rango(date(2026, 10, 1), date(2026, 10, 3))
    serie = serie_comparada(
        a, b, [(date(2026, 11, 2), Decimal(5))], [(date(2026, 10, 2), Decimal(3))]
    )
    assert serie == [
        {"etiqueta": "01/11", "actual": 0, "anterior": 0},
        {"etiqueta": "02/11", "actual": 5, "anterior": 3},
        {"etiqueta": "03/11", "actual": 0, "anterior": 0},
    ]


def test_mas_de_62_dias_se_agrupa_por_mes() -> None:
    a = Rango(date(2026, 1, 1), date(2026, 6, 30))
    b = Rango(date(2025, 1, 1), date(2025, 6, 30))
    serie = serie_comparada(
        a,
        b,
        [(date(2026, 1, 5), Decimal(1)), (date(2026, 1, 20), Decimal(2))],
        [(date(2025, 6, 30), Decimal(7))],
    )
    assert [p["etiqueta"] for p in serie] == [
        "Ene 2026",
        "Feb 2026",
        "Mar 2026",
        "Abr 2026",
        "May 2026",
        "Jun 2026",
    ]
    assert serie[0]["actual"] == 3
    assert serie[5]["anterior"] == 7


def test_variacion() -> None:
    assert variacion(Decimal(120), Decimal(100)) == Decimal("20.0")
    assert variacion(Decimal(5), Decimal(0)) is None
