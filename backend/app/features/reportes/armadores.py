"""Qué consulta y qué columnas lleva cada tipo de reporte."""

from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from datetime import date
from decimal import Decimal

from psycopg.rows import DictRow

from app.features.reportes import repository, stock_repository
from app.features.reportes.periodos import Rango, serie_comparada
from app.features.reportes.repository import Conn
from app.features.reportes.schemas import Columna, Formato, TipoReporte


@dataclass(frozen=True)
class Datos:
    titulo: str
    resumen: tuple[str, Formato, Decimal, Decimal]
    series: list[dict[str, object]]
    columnas: list[Columna]
    filas: list[DictRow]


Armador = Callable[[Conn, Rango, Rango], Awaitable[Datos]]


def _c(clave: str, titulo: str, formato: Formato = "numero") -> Columna:
    return Columna(clave=clave, titulo=titulo, formato=formato)


def _suma(datos: list[tuple[date, Decimal]]) -> Decimal:
    return sum((v for _, v in datos), Decimal(0))


async def _ventas(conn: Conn, a: Rango, b: Rango) -> Datos:
    serie_a = await repository.ventas_por_dia(conn, a.desde, a.hasta)
    serie_b = await repository.ventas_por_dia(conn, b.desde, b.hasta)
    filas = await repository.ventas_por_producto(conn, a.desde, a.hasta, b.desde, b.hasta)
    return Datos(
        titulo="Ventas",
        resumen=("Ingresos", "soles", _suma(serie_a), _suma(serie_b)),
        series=serie_comparada(a, b, serie_a, serie_b),
        columnas=[
            _c("codigo", "Código", "texto"),
            _c("nombre", "Producto", "texto"),
            _c("cantidad", "Unidades"),
            _c("total", "Ingresos", "soles"),
            _c("cantidad_anterior", "Unidades (comparación)"),
            _c("total_anterior", "Ingresos (comparación)", "soles"),
        ],
        filas=filas,
    )


async def _produccion(conn: Conn, a: Rango, b: Rango) -> Datos:
    serie_a = await repository.produccion_por_dia(conn, *a.instantes())
    serie_b = await repository.produccion_por_dia(conn, *b.instantes())
    filas = await repository.produccion_por_producto(conn, a.instantes(), b.instantes())
    return Datos(
        titulo="Producción",
        resumen=("Unidades producidas", "numero", _suma(serie_a), _suma(serie_b)),
        series=serie_comparada(a, b, serie_a, serie_b),
        columnas=[
            _c("codigo", "Código", "texto"),
            _c("nombre", "Producto", "texto"),
            _c("lotes", "Lotes"),
            _c("planificado", "Planificado"),
            _c("producido", "Producido"),
            _c("diferencia", "Diferencia"),
            _c("producido_anterior", "Producido (comparación)"),
        ],
        filas=filas,
    )


async def _mermas(conn: Conn, a: Rango, b: Rango) -> Datos:
    # Materiales y productos tienen unidades distintas: el resumen cuenta registros.
    serie_a = await stock_repository.conteo_por_dia(conn, "mermas", a.instantes())
    serie_b = await stock_repository.conteo_por_dia(conn, "mermas", b.instantes())
    filas = await stock_repository.mermas_por_causa(conn, a.instantes(), b.instantes())
    return Datos(
        titulo="Mermas",
        resumen=("Mermas registradas", "numero", _suma(serie_a), _suma(serie_b)),
        series=serie_comparada(a, b, serie_a, serie_b),
        columnas=[
            _c("tipo", "Tipo", "texto"),
            _c("nombre", "Ítem", "texto"),
            _c("causa", "Causa", "texto"),
            _c("registros", "Registros"),
            _c("cantidad", "Cantidad"),
            _c("unidad", "Unidad", "texto"),
            _c("cantidad_anterior", "Cantidad (comparación)"),
        ],
        filas=filas,
    )


async def _inventario(conn: Conn, a: Rango, b: Rango) -> Datos:
    tabla = "movimientos_inventario"
    serie_a = await stock_repository.conteo_por_dia(conn, tabla, a.instantes())
    serie_b = await stock_repository.conteo_por_dia(conn, tabla, b.instantes())
    filas = await stock_repository.inventario(conn, a.instantes(), b.instantes())
    return Datos(
        titulo="Inventario",
        resumen=("Movimientos", "numero", _suma(serie_a), _suma(serie_b)),
        series=serie_comparada(a, b, serie_a, serie_b),
        columnas=[
            _c("tipo", "Tipo", "texto"),
            _c("nombre", "Ítem", "texto"),
            _c("unidad", "Unidad", "texto"),
            _c("stock_actual", "Stock actual"),
            _c("stock_minimo", "Mínimo"),
            _c("entradas", "Entradas"),
            _c("salidas", "Salidas"),
            _c("ajustes", "Ajustes"),
            _c("movimientos_anterior", "Movimientos (comparación)"),
        ],
        filas=filas,
    )


ARMADORES: dict[TipoReporte, Armador] = {
    TipoReporte.VENTAS: _ventas,
    TipoReporte.PRODUCCION: _produccion,
    TipoReporte.MERMAS: _mermas,
    TipoReporte.INVENTARIO: _inventario,
}


ARMADORES: dict[TipoReporte, Armador] = {
    TipoReporte.VENTAS: _ventas,
    TipoReporte.PRODUCCION: _produccion,
    TipoReporte.MERMAS: _mermas,
    TipoReporte.INVENTARIO: _inventario,
}
