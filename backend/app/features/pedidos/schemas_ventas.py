"""Schemas de entrega, pago, cancelación y devolución (BR-025 a BR-028)."""

from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum
from typing import Annotated
from uuid import UUID

from pydantic import AfterValidator, BaseModel, Field

from app.features.inventario.schemas import CantidadOut
from app.features.pedidos.schemas import (
    Cantidad,
    DineroOut,
    ItemIn,
    PedidoOut,
    Texto,
    sin_repetidos,
)

LEYENDA = "Comprobante interno. No reemplaza la boleta ni la factura electrónica."


class MedioPago(StrEnum):
    EFECTIVO = "EFECTIVO"
    YAPE = "YAPE"
    PLIN = "PLIN"
    TRANSFERENCIA = "TRANSFERENCIA"


class Destino(StrEnum):
    REINGRESO = "REINGRESO"
    MERMA = "MERMA"


class EntregaIn(BaseModel):
    """Sin ítems = entregar todo lo pendiente."""

    items: Annotated[list[ItemIn], Field(max_length=50), AfterValidator(sin_repetidos)] = []


class VentaItemOut(BaseModel):
    producto_id: UUID
    cantidad: CantidadOut
    precio_unitario: DineroOut


class VentaOut(BaseModel):
    id: UUID
    fecha: date
    total: DineroOut
    items: list[VentaItemOut]


class EntregaOut(BaseModel):
    pedido: PedidoOut
    venta: VentaOut


class PagoIn(BaseModel):
    monto: Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=2)]
    medio: MedioPago


class PagoOut(BaseModel):
    id: UUID
    comprobante_numero: str
    monto: DineroOut
    medio: MedioPago
    creado_en: datetime


class ComprobanteItem(BaseModel):
    producto: str
    cantidad: CantidadOut
    precio_unitario: DineroOut
    subtotal: DineroOut


class ComprobanteOut(BaseModel):
    """BR-026 / RN-07: comprobante interno correlativo."""

    numero: str
    fecha: datetime
    pedido: str
    cliente: str
    telefono: str | None
    items: list[ComprobanteItem]
    total: DineroOut
    pagos: list[PagoOut]
    saldo: DineroOut
    leyenda: str = LEYENDA


class PagoRegistradoOut(BaseModel):
    pago: PagoOut
    saldo: DineroOut
    comprobante: ComprobanteOut


class CancelarIn(BaseModel):
    motivo: Texto


class DevolucionItemIn(BaseModel):
    producto_id: UUID
    cantidad: Cantidad
    destino: Destino


class DevolucionIn(BaseModel):
    motivo: Texto
    items: Annotated[
        list[DevolucionItemIn], Field(min_length=1, max_length=50), AfterValidator(sin_repetidos)
    ]


class DevolucionOut(BaseModel):
    id: UUID
    pedido_id: UUID
    motivo: str
    creado_en: datetime
    items: list[DevolucionItemIn]
