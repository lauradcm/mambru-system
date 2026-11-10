"""Reportes con comparación de periodos (RF-30, CUS-30). Fechas en hora de Lima."""

from datetime import date, datetime
from decimal import Decimal

from psycopg.rows import DictRow

from app.core import db
from app.core.errors import NoEncontrado
from app.features.reportes.armadores import ARMADORES
from app.features.reportes.periodos import rangos, variacion
from app.features.reportes.schemas import (
    PeriodoOut,
    PuntoSerie,
    ReporteOut,
    ResumenOut,
    TipoReporte,
)


def tipo_de(texto: str) -> TipoReporte:
    try:
        return TipoReporte(texto)
    except ValueError:
        raise NoEncontrado(
            "El reporte no existe.", {"tipos": [t.value for t in TipoReporte]}
        ) from None


def _numeros(fila: DictRow | dict[str, object]) -> dict[str, object]:
    return {k: float(v) if isinstance(v, Decimal) else v for k, v in fila.items()}


async def reporte(
    tipo: TipoReporte,
    desde: date | None = None,
    hasta: date | None = None,
    comparar_desde: date | None = None,
    comparar_hasta: date | None = None,
    ahora: datetime | None = None,
) -> ReporteOut:
    """CUS-30: resumen, serie y tabla del periodo frente al de comparación."""
    a, b = rangos(desde, hasta, comparar_desde, comparar_hasta, ahora)
    async with db.transaction() as conn:
        datos = await ARMADORES[tipo](conn, a, b)
    titulo, formato, actual, anterior = datos.resumen
    return ReporteOut(
        tipo=tipo,
        titulo=datos.titulo,
        periodo=PeriodoOut(desde=a.desde, hasta=a.hasta),
        comparado_con=PeriodoOut(desde=b.desde, hasta=b.hasta),
        resumen=ResumenOut(
            titulo=titulo,
            formato=formato,
            actual=float(actual),
            anterior=float(anterior),
            variacion=None if (v := variacion(actual, anterior)) is None else float(v),
        ),
        series=[PuntoSerie.model_validate(_numeros(p)) for p in datos.series],
        columnas=datos.columnas,
        filas=[_numeros(f) for f in datos.filas],  # type: ignore[misc]
    )
