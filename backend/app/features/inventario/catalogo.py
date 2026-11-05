"""Inventario: funciones públicas de catálogo para otras features (producción, pedidos).

Reciben la conexión de la transacción del llamador. No cambian stock: eso es `service.py`.
"""

from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal
from uuid import UUID

from app.core import db
from app.core.errors import NoEncontrado, ReglaNegocio
from app.features.inventario import catalogo_repository as repository
from app.features.inventario import repository as stock_repository
from app.features.inventario.repository import Conn

# Al cambiar el diseño se reinicia el contador; con este número de lotes se pide renovarlo.
LOTES_PARA_RENOVAR = 2
_MILESIMA = Decimal("0.001")


@dataclass(frozen=True)
class Producto:
    id: UUID
    nombre: str
    es_impreso: bool
    activo: bool
    lotes_desde_cambio_diseno: int


@dataclass(frozen=True)
class ProductoVenta:
    id: UUID
    nombre: str
    precio_venta: Decimal
    activo: bool


@dataclass(frozen=True)
class MaterialRequerido:
    material_id: UUID
    nombre: str
    unidad: str
    cantidad: Decimal
    stock_actual: Decimal

    @property
    def faltante(self) -> Decimal:
        return max(self.cantidad - self.stock_actual, Decimal(0))


async def obtener_producto(conn: Conn, producto_id: UUID) -> Producto:
    fila = await repository.obtener_producto(conn, producto_id)
    if fila is None:
        raise NoEncontrado("El producto no existe.")
    return Producto(**fila)


async def productos_para_venta(conn: Conn, producto_ids: list[UUID]) -> dict[UUID, ProductoVenta]:
    """Precio de venta vigente de cada producto (pedidos: el precio lo pone el servidor)."""
    filas = await repository.productos_para_venta(conn, producto_ids)
    return {f["id"]: ProductoVenta(**f) for f in filas}


async def materiales_de_receta(
    conn: Conn, producto_id: UUID, cantidad: Decimal
) -> list[MaterialRequerido]:
    """BR-014: receta por cantidad, a milésimas (numeric(12,3)), con el stock actual de cada uno."""
    return [
        MaterialRequerido(
            material_id=r["material_id"],
            nombre=r["nombre"],
            unidad=r["unidad"],
            cantidad=max(
                (r["cantidad_por_unidad"] * cantidad).quantize(_MILESIMA, ROUND_HALF_UP),
                _MILESIMA,
            ),
            stock_actual=r["stock_actual"],
        )
        for r in await repository.receta_con_stock(conn, producto_id)
    ]


async def contar_lote_impreso(conn: Conn, producto_id: UUID) -> bool:
    """BR-018: suma un lote al diseño vigente; desde el segundo, alerta "Renovar diseño" (una
    sola no leída por producto). Devuelve si se creó la alerta. Sin efecto si no es impreso."""
    fila = await repository.sumar_lote_impreso(conn, producto_id)
    if fila is None or fila["lotes_desde_cambio_diseno"] < LOTES_PARA_RENOVAR:
        return False
    mensaje = (
        f"Renovar diseño de {fila['nombre']}: ya van {fila['lotes_desde_cambio_diseno']} "
        "lotes con el diseño actual."
    )
    return await stock_repository.crear_alerta_si_no_hay_pendiente(
        conn, "RENOVACION_DISENO", producto_id, mensaje
    )


async def renovar_diseno(producto_id: UUID) -> Producto:
    """BR-018: el diseño cambió; el contador vuelve a 0 y su alerta pendiente queda leída."""
    async with db.transaction() as conn:
        fila = await repository.reiniciar_diseno(conn, producto_id)
        if fila is None:
            raise NoEncontrado("El producto no existe.")
        if not fila["es_impreso"]:
            raise ReglaNegocio(f"{fila['nombre']} no es un producto impreso.")
        await repository.leer_alertas_de_diseno(conn, producto_id)
        return await obtener_producto(conn, producto_id)
