"""Reservas de un pedido confirmado. Público para otras features: producción reserva aquí lo
que produce un lote de origen PEDIDO (BR-016)."""

from decimal import Decimal
from uuid import UUID

from app.core.errors import NoEncontrado, ReglaNegocio
from app.features.inventario import service as inventario
from app.features.pedidos import repository
from app.features.pedidos.repository import Conn
from app.features.pedidos.schemas import EstadoComanda, EstadoPedido, FaltanteOut
from app.features.pedidos.service import validar_comanda


async def completar_reservas(
    conn: Conn, pedido_id: UUID, *, solo: tuple[UUID, Decimal] | None = None
) -> list[FaltanteOut]:
    """Reserva lo pendiente (cantidad - reservada) con lo disponible y devuelve lo que aún falta.
    `solo=(producto, máximo)` limita la reserva a ese producto y cantidad (un lote)."""
    faltantes = []
    for item in sorted(await repository.items(conn, pedido_id), key=lambda i: i["producto_id"]):
        pendiente = Decimal(item["cantidad"] - item["cantidad_reservada"])
        intento = pendiente
        if solo is not None:
            intento = min(pendiente, solo[1]) if item["producto_id"] == solo[0] else Decimal(0)
        reservado = (
            await inventario.reservar_disponible(conn, item["producto_id"], intento)
            if intento > 0
            else Decimal(0)
        )
        if reservado > 0:
            await repository.sumar_reservada(conn, item["id"], reservado)
        if pendiente - reservado > 0:
            faltantes.append(
                FaltanteOut(
                    producto_id=item["producto_id"],
                    nombre=item["producto"],
                    cantidad=pendiente - reservado,
                )
            )
    return faltantes


async def validar_pedido_para_lote(conn: Conn, pedido_id: UUID, producto_id: UUID) -> None:
    """Un lote de origen PEDIDO apunta a un pedido CONFIRMADO que incluye ese producto."""
    pedido = await repository.obtener_pedido(conn, pedido_id)
    if pedido is None:
        raise NoEncontrado("El pedido no existe.")
    if pedido["estado"] != EstadoPedido.CONFIRMADO:
        raise ReglaNegocio(f"El pedido {pedido['codigo']} no está confirmado.")
    if all(i["producto_id"] != producto_id for i in await repository.items(conn, pedido_id)):
        raise ReglaNegocio(f"El pedido {pedido['codigo']} no incluye este producto.")


async def reservar_lote(
    conn: Conn, pedido_id: UUID, producto_id: UUID, cantidad: Decimal, usuario_id: UUID
) -> None:
    """BR-016: lo producido por un lote de pedido se reserva para ese pedido; si así queda todo
    reservado, la comanda pasa de REQUIERE_PRODUCCION a EN_ALISTAMIENTO. Si el pedido ya no
    está confirmado (p. ej., se canceló), lo producido queda como stock libre."""
    pedido = await repository.obtener_pedido(conn, pedido_id, bloquear=True)
    if pedido is None or pedido["estado"] != EstadoPedido.CONFIRMADO or cantidad <= 0:
        return
    faltantes = await completar_reservas(conn, pedido_id, solo=(producto_id, cantidad))
    comanda = await repository.obtener_comanda(conn, pedido_id=pedido_id)
    if faltantes or comanda is None or comanda["estado"] != EstadoComanda.REQUIERE_PRODUCCION:
        return
    validar_comanda(EstadoComanda.REQUIERE_PRODUCCION, EstadoComanda.EN_ALISTAMIENTO)
    await repository.cambiar_estado_comanda(
        conn, comanda["id"], EstadoComanda.EN_ALISTAMIENTO, usuario_id
    )
