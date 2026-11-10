from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel

from app.features.produccion.schemas import AvanceOut


class Indicador(BaseModel):
    id: str
    titulo: str
    valor: float
    formato: Literal["numero", "soles"]
    variacion: float | None
    sube_es_bueno: bool
    serie: list[float]


class IngresoMes(BaseModel):
    mes: str  # aaaa-mm
    total: float


class PedidoReciente(BaseModel):
    id: str
    codigo: str
    cliente: str | None
    total: float
    estado: str
    origen: str
    creado_en: datetime


class Alerta(BaseModel):
    id: str
    tipo: str
    mensaje: str
    creado_en: datetime


class DashboardAdminOut(BaseModel):
    rol: Literal["ADMINISTRADOR"] = "ADMINISTRADOR"
    indicadores: list[Indicador]
    ingresos_mensuales: list[IngresoMes]
    produccion_vs_meta: list[AvanceOut]
    pedidos_recientes: list[PedidoReciente]
    alertas: list[Alerta]


class Tarea(BaseModel):
    id: str
    titulo: str
    cantidad: int


class EntregaHoy(BaseModel):
    """Sin montos: el Trabajador no ve totales de venta en su tablero (BR-004)."""

    pedido_id: str
    codigo: str
    cliente: str | None
    tipo_entrega: str
    fecha_entrega: date | None
    estado_comanda: str | None


class DashboardTrabajadorOut(BaseModel):
    rol: Literal["TRABAJADOR"] = "TRABAJADOR"
    tareas: list[Tarea]
    entregas_hoy: list[EntregaHoy]
