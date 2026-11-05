from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum
from typing import Annotated, Protocol
from uuid import UUID

from pydantic import AfterValidator, BaseModel, Field, StringConstraints

from app.features.inventario.schemas import CantidadOut


class EstadoPedido(StrEnum):
    BORRADOR = "BORRADOR"
    CONFIRMADO = "CONFIRMADO"
    ENTREGADO = "ENTREGADO"
    CANCELADO = "CANCELADO"


class EstadoComanda(StrEnum):
    PENDIENTE = "PENDIENTE"
    REQUIERE_PRODUCCION = "REQUIERE_PRODUCCION"
    EN_ALISTAMIENTO = "EN_ALISTAMIENTO"
    LISTA = "LISTA"
    ENTREGADA = "ENTREGADA"
    CANCELADA = "CANCELADA"


class TipoEntrega(StrEnum):
    INMEDIATA = "INMEDIATA"
    PROGRAMADA = "PROGRAMADA"


class OrigenPedido(StrEnum):
    WHATSAPP = "WHATSAPP"
    MANUAL = "MANUAL"


# numeric(12,3) y numeric(12,2) en la base.
Cantidad = Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=3)]
Texto = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]
DineroOut = CantidadOut  # número JSON


class _ConProducto(Protocol):
    producto_id: UUID


def sin_repetidos[T: _ConProducto](items: list[T]) -> list[T]:
    ids = [i.producto_id for i in items]
    if len(ids) != len(set(ids)):
        raise ValueError("Un producto aparece más de una vez.")
    return items


class ItemIn(BaseModel):
    producto_id: UUID
    cantidad: Cantidad


Items = Annotated[list[ItemIn], Field(min_length=1, max_length=50), AfterValidator(sin_repetidos)]


class PedidoIn(BaseModel):
    """El precio, el total y el saldo los pone el servidor (desde productos.precio_venta)."""

    cliente_id: UUID | None = None
    tipo_entrega: TipoEntrega
    fecha_entrega: date | None = None
    items: Items


class PedidoItemOut(BaseModel):
    id: UUID
    producto_id: UUID
    producto: str
    cantidad: CantidadOut
    precio_unitario: DineroOut
    cantidad_reservada: CantidadOut
    cantidad_entregada: CantidadOut


class PedidoOut(BaseModel):
    id: UUID
    codigo: str
    cliente_id: UUID | None
    cliente: str | None
    origen: OrigenPedido
    estado: EstadoPedido
    tipo_entrega: TipoEntrega
    fecha_entrega: date | None
    total: DineroOut
    saldo: DineroOut
    motivo_cancelacion: str | None
    creado_por: UUID | None
    creado_en: datetime
    items: list[PedidoItemOut]


class ComandaOut(BaseModel):
    id: UUID
    pedido_id: UUID
    prioridad: int
    estado: EstadoComanda
    actualizado_en: datetime


class FaltanteOut(BaseModel):
    producto_id: UUID
    nombre: str
    cantidad: CantidadOut


class ConfirmacionOut(BaseModel):
    pedido: PedidoOut
    comanda: ComandaOut
    faltantes: list[FaltanteOut]


class ComandaEstadoIn(BaseModel):
    estado: EstadoComanda
