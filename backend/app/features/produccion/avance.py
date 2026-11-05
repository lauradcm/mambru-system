"""Service de avance frente a la meta (BR-019). Periodos en hora de Lima."""

from datetime import date, datetime, timedelta
from decimal import ROUND_HALF_UP, Decimal
from zoneinfo import ZoneInfo

from app.core import db
from app.features.produccion import repository
from app.features.produccion.schemas import AvanceOut, Periodo

LIMA = ZoneInfo("America/Lima")


def rango_del_periodo(periodo: Periodo, ahora: datetime) -> tuple[datetime, datetime, date]:
    """[desde, hasta) del periodo actual en Lima y el día de hoy. La semana va de lunes a
    domingo; el mes, del día 1 al último."""
    hoy = ahora.astimezone(LIMA).date()
    if periodo is Periodo.DIARIA:
        inicio, fin = hoy, hoy + timedelta(days=1)
    elif periodo is Periodo.SEMANAL:
        inicio = hoy - timedelta(days=hoy.weekday())
        fin = inicio + timedelta(days=7)
    else:
        inicio = hoy.replace(day=1)
        fin = (inicio + timedelta(days=32)).replace(day=1)

    def medianoche(d: date) -> datetime:
        return datetime(d.year, d.month, d.day, tzinfo=LIMA)

    return medianoche(inicio), medianoche(fin), hoy


def _porcentaje(producido: Decimal, meta: Decimal | None) -> Decimal | None:
    if meta is None:
        return None
    return (producido / meta * 100).quantize(Decimal("0.1"), ROUND_HALF_UP)


async def avance(periodo: Periodo, ahora: datetime | None = None) -> list[AvanceOut]:
    """CUS-19, BR-019: producido en el periodo ÷ meta vigente (la de `vigente_desde` más
    reciente ≤ hoy), por producto. Sin meta, el porcentaje es nulo."""
    desde, hasta, hoy = rango_del_periodo(periodo, ahora or datetime.now(LIMA))
    async with db.transaction() as conn:
        filas = await repository.avance(conn, periodo, desde, hasta, hoy)
    return [AvanceOut(**f, porcentaje=_porcentaje(f["producido"], f["meta"])) for f in filas]
