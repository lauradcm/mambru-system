"""Piezas internas del service de inventario (no las importan otras features)."""

from decimal import Decimal
from uuid import UUID

from psycopg.rows import DictRow

from app.core.errors import NoEncontrado, ReglaNegocio, StockInsuficiente
from app.features.inventario import repository
from app.features.inventario.repository import Conn
from app.features.inventario.schemas import (
    MovimientoOut,
    OrigenMovimiento,
    TipoItem,
    TipoMovimiento,
)


def num(valor: Decimal) -> str:
    """`4.000` → `4`; `2.250` → `2.25`."""
    return f"{valor.normalize():f}"


def validar_cantidad(cantidad: Decimal) -> None:
    if cantidad <= 0:
        raise ReglaNegocio("La cantidad debe ser mayor que cero.")


async def item_existente(conn: Conn, tipo_item: TipoItem, item_id: UUID) -> DictRow:
    """Tras un UPDATE sin filas: 404 si el ítem no existe; si existe, su estado para el error."""
    item = await repository.obtener_item(conn, tipo_item, item_id)
    if item is None:
        nombre = "material" if tipo_item is TipoItem.MATERIAL else "producto"
        raise NoEncontrado(f"El {nombre} no existe.")
    return item


def stock_insuficiente(item: DictRow, detalle: dict[str, object]) -> StockInsuficiente:
    disponible = item["stock_actual"] - item["stock_reservado"]
    return StockInsuficiente(
        f"No hay stock suficiente de {item['nombre']}: disponible {num(disponible)}.",
        {**detalle, "disponible": disponible},
    )


async def alertar_si_bajo_minimo(conn: Conn, item: DictRow) -> None:
    """BR-012: material bajo su mínimo → una alerta STOCK_MINIMO, sin duplicar las no leídas."""
    minimo = item["stock_minimo"]
    if minimo is None or item["stock_actual"] >= minimo:
        return
    mensaje = (
        f"{item['nombre']} está bajo su mínimo: quedan {num(item['stock_actual'])} "
        f"{item['unidad']} (mínimo {num(minimo)})."
    )
    await repository.crear_alerta_si_no_hay_pendiente(conn, "STOCK_MINIMO", item["id"], mensaje)


async def registrar(
    conn: Conn,
    item: DictRow,
    tipo_item: TipoItem,
    tipo: TipoMovimiento,
    cantidad: Decimal,
    origen: OrigenMovimiento,
    origen_id: UUID | None,
    usuario_id: UUID,
    motivo: str | None,
) -> MovimientoOut:
    """BR-010: inserta el movimiento con el stock que dejó el UPDATE."""
    fila = await repository.insertar_movimiento(
        conn,
        tipo_item=tipo_item,
        item_id=item["id"],
        tipo=tipo,
        cantidad=cantidad,
        stock_resultante=item["stock_actual"],
        motivo=motivo,
        origen=origen,
        origen_id=origen_id,
        creado_por=usuario_id,
    )
    return MovimientoOut.model_validate(fila)
