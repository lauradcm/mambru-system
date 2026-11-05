from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from typing import Annotated, Self
from uuid import UUID

from pydantic import AfterValidator, BaseModel, Field, StringConstraints, model_validator

from app.features.inventario.schemas import CantidadOut, TipoItem


class OrigenLote(StrEnum):
    PEDIDO = "PEDIDO"
    STOCK = "STOCK"


class EstadoLote(StrEnum):
    EN_PROCESO = "EN_PROCESO"
    TERMINADO = "TERMINADO"


class Periodo(StrEnum):
    DIARIA = "DIARIA"
    SEMANAL = "SEMANAL"
    MENSUAL = "MENSUAL"


# numeric(12,3) en la base.
CantidadPositiva = Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=3)]
Cantidad = Annotated[Decimal, Field(ge=0, max_digits=12, decimal_places=3)]
Texto = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]


class LoteIn(BaseModel):
    producto_id: UUID
    cantidad_planificada: CantidadPositiva
    origen: OrigenLote
    pedido_id: UUID | None = None

    @model_validator(mode="after")
    def _pedido_segun_origen(self) -> Self:
        if self.origen is OrigenLote.PEDIDO and self.pedido_id is None:
            raise ValueError("Un lote de origen PEDIDO necesita pedido_id.")
        if self.origen is OrigenLote.STOCK and self.pedido_id is not None:
            raise ValueError("Un lote de origen STOCK no lleva pedido_id.")
        return self


class ConsumoOut(BaseModel):
    material_id: UUID
    nombre: str
    unidad: str
    cantidad_esperada: CantidadOut
    cantidad_real: CantidadOut | None


class LoteOut(BaseModel):
    id: UUID
    numero: str
    producto_id: UUID
    producto: str
    origen: OrigenLote
    pedido_id: UUID | None
    cantidad_planificada: CantidadOut
    cantidad_producida: CantidadOut | None
    diferencia: CantidadOut | None
    causa_diferencia: str | None
    estado: EstadoLote
    creado_por: UUID
    creado_en: datetime
    terminado_en: datetime | None
    materiales: list[ConsumoOut]


class FaltanteOut(BaseModel):
    material_id: UUID
    nombre: str
    unidad: str
    necesario: CantidadOut
    disponible: CantidadOut
    faltante: CantidadOut


class LoteCreadoOut(LoteOut):
    """BR-014: los faltantes se informan sin bloquear; BR-018: si se pidió renovar el diseño."""

    faltantes: list[FaltanteOut]
    alerta_renovacion: bool


class ConsumoItemIn(BaseModel):
    material_id: UUID
    cantidad_real: Cantidad


def _sin_repetidos(items: list[ConsumoItemIn]) -> list[ConsumoItemIn]:
    ids = [i.material_id for i in items]
    if len(ids) != len(set(ids)):
        raise ValueError("Un material aparece más de una vez.")
    return items


class ConsumoIn(BaseModel):
    items: Annotated[
        list[ConsumoItemIn], Field(min_length=1, max_length=100), AfterValidator(_sin_repetidos)
    ]


class ProduccionIn(BaseModel):
    cantidad_producida: Cantidad
    causa_diferencia: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] = ""


class MermaIn(BaseModel):
    lote_id: UUID | None = None
    tipo_item: TipoItem
    item_id: UUID
    cantidad: CantidadPositiva
    causa: Texto  # BR-017


class MermaOut(BaseModel):
    id: UUID
    lote_id: UUID | None
    tipo_item: TipoItem
    item_id: UUID
    cantidad: CantidadOut
    causa: str
    stock_resultante: CantidadOut
    creado_por: UUID
    creado_en: datetime


class AvanceOut(BaseModel):
    producto_id: UUID
    nombre: str
    producido: CantidadOut
    meta: CantidadOut | None
    porcentaje: CantidadOut | None
