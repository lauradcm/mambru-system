from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, Field, PlainSerializer


class TipoItem(StrEnum):
    MATERIAL = "MATERIAL"
    PRODUCTO = "PRODUCTO"


class TipoMovimiento(StrEnum):
    ENTRADA = "ENTRADA"
    SALIDA = "SALIDA"
    AJUSTE = "AJUSTE"


class OrigenMovimiento(StrEnum):
    COMPRA = "COMPRA"
    CONSUMO = "CONSUMO"
    PRODUCCION = "PRODUCCION"
    MERMA = "MERMA"
    ENTREGA = "ENTREGA"
    DEVOLUCION = "DEVOLUCION"
    AJUSTE = "AJUSTE"


# numeric(12,3) en la base.
Cantidad = Annotated[Decimal, Field(ge=0, max_digits=12, decimal_places=3)]


# En las respuestas, número JSON (como PostgREST y el detalle de los errores), no texto.
CantidadOut = Annotated[Decimal, PlainSerializer(float, return_type=float, when_used="json")]


class MovimientoIn(BaseModel):
    """Movimiento manual. En un AJUSTE, `cantidad` es el conteo físico (el stock nuevo)."""

    tipo_item: TipoItem
    item_id: UUID
    tipo: TipoMovimiento
    cantidad: Cantidad
    motivo: Annotated[str, Field(max_length=500)] | None = None


class MovimientoOut(BaseModel):
    id: UUID
    tipo_item: TipoItem
    item_id: UUID
    tipo: TipoMovimiento
    cantidad: CantidadOut
    stock_resultante: CantidadOut
    motivo: str | None
    origen: OrigenMovimiento
    origen_id: UUID | None
    creado_por: UUID
    creado_en: datetime


class DisenoOut(BaseModel):
    """BR-018: estado del diseño impreso de un producto."""

    id: UUID
    nombre: str
    es_impreso: bool
    lotes_desde_cambio_diseno: int
