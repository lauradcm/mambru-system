"""Inventario: única puerta para cambiar stock (BR-009 a BR-013).

Las funciones públicas reciben la conexión de la transacción del llamador (compras, producción,
pedidos): el movimiento y el resto de su operación se confirman o se revierten juntos. Cada
cambio es un solo UPDATE condicionado; nunca se lee y luego se escribe.
"""

from decimal import Decimal
from uuid import UUID

from app.core import db
from app.core.errors import ReglaNegocio
from app.features.inventario import _soporte as s
from app.features.inventario import repository
from app.features.inventario.repository import Conn
from app.features.inventario.schemas import (
    MovimientoIn,
    MovimientoOut,
    OrigenMovimiento,
    TipoItem,
    TipoMovimiento,
)
from app.features.usuarios.schemas import PerfilOut


async def entrada(
    conn: Conn,
    tipo_item: TipoItem,
    item_id: UUID,
    cantidad: Decimal,
    origen: OrigenMovimiento,
    origen_id: UUID | None,
    usuario_id: UUID,
    motivo: str | None = None,
) -> MovimientoOut:
    """BR-010: suma stock y deja el movimiento ENTRADA con su stock resultante."""
    s.validar_cantidad(cantidad)
    item = await repository.sumar_stock(conn, tipo_item, item_id, cantidad)
    if item is None:
        item = await s.item_existente(conn, tipo_item, item_id)  # lanza 404
    return await s.registrar(
        conn,
        item,
        tipo_item,
        TipoMovimiento.ENTRADA,
        cantidad,
        origen,
        origen_id,
        usuario_id,
        motivo,
    )


async def salida(
    conn: Conn,
    tipo_item: TipoItem,
    item_id: UUID,
    cantidad: Decimal,
    origen: OrigenMovimiento,
    origen_id: UUID | None,
    usuario_id: UUID,
    motivo: str | None = None,
) -> MovimientoOut:
    """BR-009: resta solo si alcanza el disponible (409 si no); BR-012: alerta de mínimo."""
    s.validar_cantidad(cantidad)
    item = await repository.restar_stock(conn, tipo_item, item_id, cantidad)
    if item is None:
        actual = await s.item_existente(conn, tipo_item, item_id)
        raise s.stock_insuficiente(actual, {"tipo_item": tipo_item, "item_id": item_id})
    movimiento = await s.registrar(
        conn,
        item,
        tipo_item,
        TipoMovimiento.SALIDA,
        cantidad,
        origen,
        origen_id,
        usuario_id,
        motivo,
    )
    await s.alertar_si_bajo_minimo(conn, item)
    return movimiento


async def ajuste(
    conn: Conn,
    tipo_item: TipoItem,
    item_id: UUID,
    cantidad_nueva: Decimal,
    motivo: str | None,
    usuario_id: UUID,
) -> MovimientoOut:
    """BR-010: fija el stock al conteo físico con motivo obligatorio; BR-009 y BR-012."""
    motivo = (motivo or "").strip()
    if not motivo:
        raise ReglaNegocio("Un ajuste de inventario exige un motivo.")
    if cantidad_nueva < 0:
        raise ReglaNegocio("El stock no puede ser negativo.")

    item = await repository.fijar_stock(conn, tipo_item, item_id, cantidad_nueva)
    if item is None:
        actual = await s.item_existente(conn, tipo_item, item_id)
        raise ReglaNegocio(
            f"{actual['nombre']} tiene {s.num(actual['stock_reservado'])} reservado: el stock "
            "no puede quedar por debajo de lo reservado.",
            {"reservado": actual["stock_reservado"]},
        )
    diferencia = abs(item["stock_actual"] - item["stock_anterior"])
    if diferencia == 0:
        actual = s.num(item["stock_actual"])
        raise ReglaNegocio(f"El stock ya es {actual}: no hay nada que ajustar.")

    movimiento = await s.registrar(
        conn,
        item,
        tipo_item,
        TipoMovimiento.AJUSTE,
        diferencia,
        OrigenMovimiento.AJUSTE,
        None,
        usuario_id,
        motivo,
    )
    await s.alertar_si_bajo_minimo(conn, item)
    return movimiento


async def reservar(conn: Conn, producto_id: UUID, cantidad: Decimal) -> Decimal:
    """BR-009/BR-011: reserva todo o nada del disponible y devuelve lo reservado. Sin movimiento."""
    s.validar_cantidad(cantidad)
    if await repository.sumar_reserva(conn, producto_id, cantidad) is None:
        actual = await s.item_existente(conn, TipoItem.PRODUCTO, producto_id)
        raise s.stock_insuficiente(actual, {"producto_id": producto_id})
    return cantidad


async def liberar(conn: Conn, producto_id: UUID, cantidad: Decimal) -> None:
    """BR-009: devuelve al disponible lo reservado, nunca más de lo reservado. Sin movimiento."""
    s.validar_cantidad(cantidad)
    if await repository.restar_reserva(conn, producto_id, cantidad) is None:
        actual = await s.item_existente(conn, TipoItem.PRODUCTO, producto_id)
        raise ReglaNegocio(
            f"{actual['nombre']} solo tiene {s.num(actual['stock_reservado'])} reservado.",
            {"producto_id": producto_id, "reservado": actual["stock_reservado"]},
        )


async def registrar_movimiento(usuario: PerfilOut, datos: MovimientoIn) -> MovimientoOut:
    """CUS-12: movimiento manual en una transacción. Usa el origen AJUSTE (Q-31)."""
    async with db.transaction() as conn:
        if datos.tipo is TipoMovimiento.AJUSTE:
            return await ajuste(
                conn, datos.tipo_item, datos.item_id, datos.cantidad, datos.motivo, usuario.id
            )
        operacion = entrada if datos.tipo is TipoMovimiento.ENTRADA else salida
        return await operacion(
            conn,
            datos.tipo_item,
            datos.item_id,
            datos.cantidad,
            OrigenMovimiento.AJUSTE,
            None,
            usuario.id,
            (datos.motivo or "").strip() or None,
        )
