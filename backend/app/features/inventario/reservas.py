"""Reservas de productos terminados para pedidos (BR-009, BR-011, BR-022, BR-025).

Se usan como `inventario.service.<función>` (service las reexporta). Reciben la conexión de la
transacción del llamador y cada cambio es un único UPDATE condicionado.
"""

from decimal import Decimal
from uuid import UUID

from app.core.errors import NoEncontrado, ReglaNegocio, StockInsuficiente
from app.features.inventario import _soporte as s
from app.features.inventario import reservas_repository as repository
from app.features.inventario.repository import Conn
from app.features.inventario.schemas import (
    MovimientoOut,
    OrigenMovimiento,
    TipoItem,
    TipoMovimiento,
)


async def reservar(conn: Conn, producto_id: UUID, cantidad: Decimal) -> Decimal:
    """BR-009/BR-011: reserva todo o nada del disponible y devuelve lo reservado. Sin movimiento."""
    s.validar_cantidad(cantidad)
    if await repository.sumar_reserva(conn, producto_id, cantidad) is None:
        actual = await s.item_existente(conn, TipoItem.PRODUCTO, producto_id)
        raise s.stock_insuficiente(actual, {"producto_id": producto_id})
    return cantidad


async def reservar_disponible(conn: Conn, producto_id: UUID, cantidad: Decimal) -> Decimal:
    """BR-022: reserva lo disponible hasta `cantidad` (puede ser 0) y devuelve cuánto reservó.
    La fila queda bloqueada: dos pedidos a la vez por el último stock no reservan lo mismo."""
    s.validar_cantidad(cantidad)
    fila = await repository.sumar_reserva_disponible(conn, producto_id, cantidad)
    if fila is None:
        raise NoEncontrado("El producto no existe.")
    return Decimal(fila["reservado"])


async def liberar(conn: Conn, producto_id: UUID, cantidad: Decimal) -> None:
    """BR-009: devuelve al disponible lo reservado, nunca más de lo reservado. Sin movimiento."""
    s.validar_cantidad(cantidad)
    if await repository.restar_reserva(conn, producto_id, cantidad) is None:
        actual = await s.item_existente(conn, TipoItem.PRODUCTO, producto_id)
        raise ReglaNegocio(
            f"{actual['nombre']} solo tiene {s.num(actual['stock_reservado'])} reservado.",
            {"producto_id": producto_id, "reservado": actual["stock_reservado"]},
        )


async def despachar_reservado(
    conn: Conn,
    producto_id: UUID,
    cantidad: Decimal,
    origen: OrigenMovimiento,
    origen_id: UUID | None,
    usuario_id: UUID,
    motivo: str | None = None,
) -> MovimientoOut:
    """BR-025: entrega lo reservado; baja físico y reservado en el mismo UPDATE (el CHECK
    reservado ≤ actual se mantiene) y registra la SALIDA. 409 si no hay tanto reservado."""
    s.validar_cantidad(cantidad)
    item = await repository.despachar_reservado(conn, producto_id, cantidad)
    if item is None:
        actual = await s.item_existente(conn, TipoItem.PRODUCTO, producto_id)
        raise StockInsuficiente(
            f"{actual['nombre']} solo tiene {s.num(actual['stock_reservado'])} reservado.",
            {"producto_id": producto_id, "reservado": actual["stock_reservado"]},
        )
    return await s.registrar(
        conn,
        item,
        TipoItem.PRODUCTO,
        TipoMovimiento.SALIDA,
        cantidad,
        origen,
        origen_id,
        usuario_id,
        motivo,
    )
