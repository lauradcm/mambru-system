"""Confirmar un pedido (BR-022, BR-023): reserva atómica y comanda con prioridad."""

from datetime import date
from decimal import Decimal
from uuid import UUID

from app.core import db
from app.core.errors import ReglaNegocio
from app.features.inventario import service as inventario
from app.features.pedidos import repository
from app.features.pedidos.repository import Conn
from app.features.pedidos.schemas import (
    ComandaOut,
    ConfirmacionOut,
    EstadoComanda,
    EstadoPedido,
    FaltanteOut,
    TipoEntrega,
)
from app.features.pedidos.service import detalle, pedido_bloqueado, validar_comanda, validar_pedido
from app.features.usuarios.schemas import PerfilOut


def prioridad(tipo_entrega: str, fecha_entrega: date | None) -> int:
    """BR-023: las inmediatas primero (0); las programadas por fecha (aaaammdd). A igual
    prioridad, el tablero ordena por la creación del pedido."""
    if tipo_entrega == TipoEntrega.INMEDIATA or fecha_entrega is None:
        return 0
    return int(fecha_entrega.strftime("%Y%m%d"))


async def confirmar_en(conn: Conn, usuario_id: UUID, pedido_id: UUID) -> ConfirmacionOut:
    """La operación sobre la transacción del llamador (también la usa el test de concurrencia)."""
    pedido = await pedido_bloqueado(conn, pedido_id)
    validar_pedido(EstadoPedido(pedido["estado"]), EstadoPedido.CONFIRMADO)
    if pedido["cliente_id"] is None:
        raise ReglaNegocio("Para confirmar el pedido, elige un cliente.")
    if pedido["tipo_entrega"] == TipoEntrega.PROGRAMADA and pedido["fecha_entrega"] is None:
        raise ReglaNegocio("Una entrega programada necesita fecha.")

    faltantes: list[FaltanteOut] = []
    # Siempre en el mismo orden de productos: dos confirmaciones no se bloquean en cruz.
    for item in sorted(await repository.items(conn, pedido_id), key=lambda i: i["producto_id"]):
        reservado = await inventario.reservar_disponible(
            conn, item["producto_id"], item["cantidad"]
        )
        if reservado > 0:
            await repository.sumar_reservada(conn, item["id"], reservado)
        if reservado < item["cantidad"]:
            faltantes.append(
                FaltanteOut(
                    producto_id=item["producto_id"],
                    nombre=item["producto"],
                    cantidad=Decimal(item["cantidad"]) - reservado,
                )
            )

    estado = EstadoComanda.REQUIERE_PRODUCCION if faltantes else EstadoComanda.PENDIENTE
    validar_comanda(None, estado)
    await repository.cambiar_estado_pedido(conn, pedido_id, EstadoPedido.CONFIRMADO)
    comanda = await repository.insertar_comanda(
        conn, pedido_id, prioridad(pedido["tipo_entrega"], pedido["fecha_entrega"]), estado
    )
    await repository.registrar_historial(conn, comanda["id"], estado, usuario_id)
    return ConfirmacionOut(
        pedido=await detalle(conn, pedido_id),
        comanda=ComandaOut.model_validate(comanda),
        faltantes=sorted(faltantes, key=lambda f: f.nombre),
    )


async def confirmar(usuario: PerfilOut, pedido_id: UUID) -> ConfirmacionOut:
    """CUS-24: todo en una transacción; si falta stock reserva lo disponible (BR-022)."""
    async with db.transaction() as conn:
        return await confirmar_en(conn, usuario.id, pedido_id)
