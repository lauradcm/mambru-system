"""Periodos de los reportes en hora de Lima: rangos de días, comparación y agrupación."""

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from app.core.errors import ReglaNegocio

LIMA = ZoneInfo("America/Lima")
# Más de dos meses por día se vuelve ilegible: se agrupa por mes.
MAX_DIAS_POR_DIA = 62
MESES = ("Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic")


@dataclass(frozen=True)
class Rango:
    """Días [desde, hasta], ambos incluidos."""

    desde: date
    hasta: date

    @property
    def dias(self) -> int:
        return (self.hasta - self.desde).days + 1

    def instantes(self) -> tuple[datetime, datetime]:
        """[inicio, fin) en Lima, para columnas `timestamptz`."""
        fin = self.hasta + timedelta(days=1)
        return (
            datetime(self.desde.year, self.desde.month, self.desde.day, tzinfo=LIMA),
            datetime(fin.year, fin.month, fin.day, tzinfo=LIMA),
        )


def hoy_lima(ahora: datetime | None = None) -> date:
    return (ahora or datetime.now(LIMA)).astimezone(LIMA).date()


def rangos(
    desde: date | None,
    hasta: date | None,
    comparar_desde: date | None,
    comparar_hasta: date | None,
    ahora: datetime | None = None,
) -> tuple[Rango, Rango]:
    """Periodo pedido (por defecto, el mes en curso hasta hoy) y el de comparación (por
    defecto, el inmediatamente anterior de igual duración)."""
    hoy = hoy_lima(ahora)
    actual = Rango(desde or hoy.replace(day=1), hasta or hoy)
    if actual.desde > actual.hasta:
        raise ReglaNegocio("La fecha inicial no puede ser posterior a la final.")
    if (comparar_desde is None) != (comparar_hasta is None):
        raise ReglaNegocio("Indica las dos fechas del periodo de comparación.")
    if comparar_desde and comparar_hasta:
        anterior = Rango(comparar_desde, comparar_hasta)
        if anterior.desde > anterior.hasta:
            raise ReglaNegocio("El periodo de comparación tiene las fechas al revés.")
    else:
        fin = actual.desde - timedelta(days=1)
        anterior = Rango(fin - timedelta(days=actual.dias - 1), fin)
    return actual, anterior


def por_mes(rango: Rango) -> bool:
    return rango.dias > MAX_DIAS_POR_DIA


def _indice(rango: Rango, dia: date, mensual: bool) -> int:
    if mensual:
        return (dia.year - rango.desde.year) * 12 + dia.month - rango.desde.month
    return (dia - rango.desde).days


def _etiqueta(rango: Rango, i: int, mensual: bool) -> str:
    if mensual:
        m = rango.desde.month - 1 + i
        return f"{MESES[m % 12]} {rango.desde.year + m // 12}"
    d = rango.desde + timedelta(days=i)
    return f"{d.day:02d}/{d.month:02d}"


def serie_comparada(
    actual: Rango,
    anterior: Rango,
    datos_actual: Iterable[tuple[date, Decimal]],
    datos_anterior: Iterable[tuple[date, Decimal]],
) -> list[dict[str, object]]:
    """Alinea los dos periodos por posición (día 1 con día 1, o mes 1 con mes 1) para el
    gráfico comparativo. La etiqueta es la del periodo actual."""
    mensual = por_mes(actual) or por_mes(anterior)

    def cubetas(rango: Rango, datos: Iterable[tuple[date, Decimal]]) -> dict[int, Decimal]:
        acumulado: dict[int, Decimal] = {}
        for dia, valor in datos:
            i = _indice(rango, dia, mensual)
            acumulado[i] = acumulado.get(i, Decimal(0)) + valor
        return acumulado

    a, b = cubetas(actual, datos_actual), cubetas(anterior, datos_anterior)
    largo = max(_indice(actual, actual.hasta, mensual), _indice(anterior, anterior.hasta, mensual))
    return [
        {
            "etiqueta": _etiqueta(actual, i, mensual),
            "actual": a.get(i, Decimal(0)),
            "anterior": b.get(i, Decimal(0)),
        }
        for i in range(largo + 1)
    ]


def variacion(actual: Decimal, anterior: Decimal) -> Decimal | None:
    """Variación porcentual; sin base de comparación no hay porcentaje."""
    if anterior == 0:
        return None
    return round((actual - anterior) / anterior * 100, 1)
