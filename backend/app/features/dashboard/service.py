"""Dashboard según el rol (CUS-19): indicadores del negocio o tareas del día."""

from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from app.core import db
from app.features.dashboard import repository
from app.features.dashboard.schemas import (
    Alerta,
    DashboardAdminOut,
    DashboardTrabajadorOut,
    EntregaHoy,
    Indicador,
    IngresoMes,
    PedidoReciente,
    Tarea,
)
from app.features.produccion import avance
from app.features.produccion.schemas import Periodo

LIMA = ZoneInfo("America/Lima")
MESES_INGRESOS = 12


def _medianoche(d: date) -> datetime:
    return datetime(d.year, d.month, d.day, tzinfo=LIMA)


def _mes(base: date, n: int) -> date:
    total = base.year * 12 + base.month - 1 + n
    return date(total // 12, total % 12 + 1, 1)


def _variacion(actual: float, anterior: float) -> float | None:
    return None if anterior == 0 else round((actual - anterior) / anterior * 100, 1)


async def admin(ahora: datetime | None = None) -> DashboardAdminOut:
    hoy = (ahora or datetime.now(LIMA)).astimezone(LIMA).date()
    inicio_mes = hoy.replace(day=1)
    # El mes anterior se compara hasta el mismo día, para no castigar un mes en curso.
    inicio_ant = _mes(inicio_mes, -1)
    fin_ant = min(inicio_ant + (hoy - inicio_mes), inicio_mes - timedelta(days=1))
    semana = hoy - timedelta(days=6)
    async with db.transaction() as conn:
        ventas = await repository.ventas_por_dia(conn, inicio_ant, hoy)
        ingresos = await repository.ingresos_por_mes(conn, _mes(inicio_mes, 1 - MESES_INGRESOS))
        pedidos = await repository.pedidos_por_dia(
            conn, _medianoche(semana - timedelta(days=1)), _medianoche(hoy + timedelta(days=1))
        )
        comandas = await repository.comandas_por_estado(conn)
        conteos = await repository.conteos(conn)
        recientes = await repository.pedidos_recientes(conn)
        alertas = await repository.alertas(conn)
    produccion = await avance.avance(Periodo.MENSUAL, ahora)

    ventas_mes = sum(v for d, v in ventas.items() if d >= inicio_mes)
    ventas_ant = sum(v for d, v in ventas.items() if inicio_ant <= d <= fin_ant)
    dias_mes = [inicio_mes + timedelta(days=i) for i in range((hoy - inicio_mes).days + 1)]
    dias_semana = [semana + timedelta(days=i) for i in range(7)]
    pedidos_hoy = pedidos.get(hoy, 0)
    indicadores = [
        Indicador(
            id="ventas_mes",
            titulo="Ventas del mes",
            valor=ventas_mes,
            formato="soles",
            variacion=_variacion(ventas_mes, ventas_ant),
            sube_es_bueno=True,
            serie=[ventas.get(d, 0.0) for d in dias_mes],
        ),
        Indicador(
            id="pedidos_hoy",
            titulo="Pedidos de hoy",
            valor=pedidos_hoy,
            formato="numero",
            variacion=_variacion(pedidos_hoy, pedidos.get(hoy - timedelta(days=1), 0)),
            sube_es_bueno=True,
            serie=[float(pedidos.get(d, 0)) for d in dias_semana],
        ),
        Indicador(
            id="comandas_pendientes",
            titulo="Comandas pendientes",
            valor=sum(comandas.values()),
            formato="numero",
            variacion=None,
            sube_es_bueno=False,
            serie=[],
        ),
        Indicador(
            id="materiales_bajo_minimo",
            titulo="Materiales bajo mínimo",
            valor=conteos["bajo_minimo"],
            formato="numero",
            variacion=None,
            sube_es_bueno=False,
            serie=[],
        ),
    ]
    meses = [_mes(inicio_mes, i - MESES_INGRESOS + 1) for i in range(MESES_INGRESOS)]
    return DashboardAdminOut(
        indicadores=indicadores,
        ingresos_mensuales=[
            IngresoMes(mes=f"{m.year}-{m.month:02d}", total=ingresos.get(m, 0.0)) for m in meses
        ],
        produccion_vs_meta=produccion,
        pedidos_recientes=[PedidoReciente.model_validate(p) for p in recientes],
        alertas=[Alerta.model_validate(a) for a in alertas],
    )


async def trabajador(ahora: datetime | None = None) -> DashboardTrabajadorOut:
    hoy = (ahora or datetime.now(LIMA)).astimezone(LIMA).date()
    async with db.transaction() as conn:
        comandas = await repository.comandas_por_estado(conn)
        conteos = await repository.conteos(conn)
        entregas = await repository.entregas_de_hoy(conn, hoy)
    tareas = [
        ("por_alistar", "Comandas por alistar", comandas.get("PENDIENTE", 0)),
        ("en_alistamiento", "En alistamiento", comandas.get("EN_ALISTAMIENTO", 0)),
        ("listas", "Listas para entregar", comandas.get("LISTA", 0)),
        ("requieren_produccion", "Requieren producción", comandas.get("REQUIERE_PRODUCCION", 0)),
        ("lotes_en_proceso", "Lotes en proceso", conteos["lotes_en_proceso"]),
        ("recepciones", "Compras por recibir", conteos["recepciones_pendientes"]),
        ("whatsapp", "Borradores de WhatsApp", conteos["borradores_whatsapp"]),
    ]
    return DashboardTrabajadorOut(
        tareas=[Tarea(id=i, titulo=t, cantidad=int(n)) for i, t, n in tareas],
        entregas_hoy=[EntregaHoy.model_validate(e) for e in entregas],
    )
