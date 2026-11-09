"""Estimación de demanda por promedio móvil de 3 meses (RF-33, CUS-33, BR-031)."""

from datetime import date, datetime
from decimal import ROUND_HALF_UP, Decimal
from uuid import UUID

from app.core import db
from app.core.errors import NoEncontrado
from app.features.reportes import ventas_repository
from app.features.reportes.periodos import hoy_lima
from app.features.reportes.schemas import DemandaOut, PuntoDemanda

VENTANA = 3


def sumar_meses(mes: date, n: int) -> date:
    total = mes.year * 12 + mes.month - 1 + n
    return date(total // 12, total % 12 + 1, 1)


def promedio_movil(valores: list[Decimal]) -> Decimal:
    """BR-031: promedio de los últimos 3 valores (meses sin ventas cuentan como 0)."""
    ultimos = valores[-VENTANA:]
    return (sum(ultimos, Decimal(0)) / VENTANA).quantize(Decimal("0.01"), ROUND_HALF_UP)


def _mes(m: date) -> str:
    return f"{m.year}-{m.month:02d}"


async def demanda(producto_id: UUID, meses: int = 12, ahora: datetime | None = None) -> DemandaOut:
    """Histórico de los `meses` meses completos, la estimación de cada mes que tiene 3 meses
    previos desde la primera venta (línea punteada) y la del mes en curso (siempre, el último
    punto), más la meta mensual vigente."""
    hoy = hoy_lima(ahora)
    mes_actual = hoy.replace(day=1)
    # Se leen 3 meses más para estimar también el primer mes del histórico.
    inicio = sumar_meses(mes_actual, -(meses + VENTANA))
    async with db.transaction() as conn:
        prod = await ventas_repository.producto(conn, producto_id)
        if prod is None:
            raise NoEncontrado("El producto no existe.")
        unidades = await ventas_repository.unidades_por_mes(conn, producto_id, inicio, mes_actual)
        meta = await ventas_repository.meta_mensual(conn, producto_id, hoy)

    todos = [sumar_meses(inicio, i) for i in range(meses + VENTANA)]
    valores = [unidades.get(m, Decimal(0)) for m in todos]
    historico = [
        PuntoDemanda(mes=_mes(m), venta=float(v))
        for m, v in zip(todos[VENTANA:], valores[VENTANA:], strict=True)
    ]
    # Antes de la primera venta registrada no hay historia: un estimado ahí sería un 0
    # artificial. Se estima desde que hay 3 meses completos desde esa primera venta.
    primero = next((i for i, v in enumerate(valores) if v > 0), len(todos))
    estimado = [
        PuntoDemanda(mes=_mes(todos[i]), venta=float(promedio_movil(valores[:i])))
        for i in range(max(VENTANA, primero + VENTANA), len(todos))
    ]
    estimado.append(PuntoDemanda(mes=_mes(mes_actual), venta=float(promedio_movil(valores))))
    return DemandaOut(
        producto_id=str(prod["id"]),
        producto=prod["nombre"],
        historico=historico,
        estimado=estimado,
        meta=float(meta) if meta is not None else None,
    )
