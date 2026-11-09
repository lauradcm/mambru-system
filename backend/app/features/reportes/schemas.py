from datetime import date
from decimal import Decimal
from enum import StrEnum
from typing import Literal

from pydantic import BaseModel

# Las cantidades viajan como números JSON (docs/04-api-contracts.md), no como texto.
Numero = float


class TipoReporte(StrEnum):
    INVENTARIO = "inventario"
    PRODUCCION = "produccion"
    VENTAS = "ventas"
    MERMAS = "mermas"


class FormatoExportacion(StrEnum):
    XLSX = "xlsx"
    PDF = "pdf"


Formato = Literal["texto", "numero", "soles", "fecha"]


class Columna(BaseModel):
    clave: str
    titulo: str
    formato: Formato = "texto"


class PeriodoOut(BaseModel):
    desde: date
    hasta: date


class ResumenOut(BaseModel):
    titulo: str
    formato: Formato
    actual: Numero
    anterior: Numero
    variacion: Numero | None


class PuntoSerie(BaseModel):
    etiqueta: str
    actual: Numero
    anterior: Numero


class ReporteOut(BaseModel):
    tipo: TipoReporte
    titulo: str
    periodo: PeriodoOut
    comparado_con: PeriodoOut
    resumen: ResumenOut
    series: list[PuntoSerie]
    columnas: list[Columna]
    filas: list[dict[str, str | float | int | bool | date | None]]


class FilaInvalida(BaseModel):
    fila: int
    motivo: str


class ImportacionOut(BaseModel):
    importadas: int
    total: Numero
    desde: date
    hasta: date


class PuntoDemanda(BaseModel):
    mes: str  # aaaa-mm
    venta: Numero


class DemandaOut(BaseModel):
    producto_id: str
    producto: str
    historico: list[PuntoDemanda]
    estimado: list[PuntoDemanda]
    meta: Numero | None


def numero(valor: Decimal | float | int | None) -> float:
    return float(valor or 0)
