from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum
from typing import Annotated, Protocol
from uuid import UUID

from pydantic import AfterValidator, BaseModel, Field

from app.features.inventario.schemas import CantidadOut


class EstadoCompra(StrEnum):
    PENDIENTE = "PENDIENTE"
    PARCIAL = "PARCIAL"
    RECIBIDA = "RECIBIDA"


# numeric(12,3) y numeric(12,4) en la base.
Cantidad = Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=3)]
PrecioUnitario = Annotated[Decimal, Field(ge=0, max_digits=12, decimal_places=4)]
DineroOut = CantidadOut  # número JSON, como PostgREST


class _ConMaterial(Protocol):
    material_id: UUID


def _sin_repetidos[T: _ConMaterial](items: list[T]) -> list[T]:
    ids = [i.material_id for i in items]
    if len(ids) != len(set(ids)):
        raise ValueError("Un material aparece más de una vez.")
    return items


# ── POST /compras (Administrador) ───────────────────────────────────────────────────────────


class CompraItemIn(BaseModel):
    material_id: UUID
    cantidad: Cantidad
    precio_unitario: PrecioUnitario


class CompraIn(BaseModel):
    """El total no se recibe: lo calcula el servidor (BR-029)."""

    proveedor_id: UUID
    items: Annotated[
        list[CompraItemIn], Field(min_length=1, max_length=50), AfterValidator(_sin_repetidos)
    ]
    # Q-38: la evidencia se sube antes de crear la compra, con un uuid propio.
    evidencia_path: (
        Annotated[
            str,
            Field(
                pattern=r"^compras/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
                r"\.(jpg|png|webp|pdf)$"
            ),
        ]
        | None
    ) = None


class CompraItemOut(BaseModel):
    id: UUID
    material_id: UUID
    cantidad: CantidadOut
    cantidad_recibida: CantidadOut
    precio_unitario: DineroOut


class CompraOut(BaseModel):
    id: UUID
    codigo: str
    proveedor_id: UUID
    fecha: date
    estado: EstadoCompra
    total: DineroOut
    evidencia_path: str | None
    creado_por: UUID
    creado_en: datetime
    items: list[CompraItemOut]


# ── GET /compras/pendientes (Trabajador): SIN precios ni total (RNF-02, BR-004) ─────────────


class PendienteItemOut(BaseModel):
    material_id: UUID
    nombre: str
    unidad: str
    cantidad: CantidadOut
    cantidad_recibida: CantidadOut


class CompraPendienteOut(BaseModel):
    id: UUID
    codigo: str
    proveedor: str
    fecha: date
    estado: EstadoCompra
    items: list[PendienteItemOut]


# ── POST /compras/{id}/recepciones (Trabajador) ─────────────────────────────────────────────


class RecepcionItemIn(BaseModel):
    material_id: UUID
    cantidad: Cantidad


class RecepcionIn(BaseModel):
    items: Annotated[
        list[RecepcionItemIn], Field(min_length=1, max_length=50), AfterValidator(_sin_repetidos)
    ]
    # Recibir más de lo pendiente exige confirmarlo; queda en `observacion`.
    confirmar_exceso: bool = False


class RecepcionOut(BaseModel):
    recepcion_id: UUID
    estado_compra: EstadoCompra
    observacion: str | None
