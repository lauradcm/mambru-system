"""Entrega (BR-025): convierte la reserva en salida, crea o amplía la venta y, al completar,
deja el pedido ENTREGADO y la comanda ENTREGADA. Todo en una transacción."""

from decimal import Decimal
from uuid import UUID

from app.core import db
from app.core.errors import ReglaNegocio
from app.features.inventario import service as inventario
from app.features.inventario.schemas import OrigenMovimiento
from app.features.pedidos import repository, ventas_repository
from app.features.pedidos.schemas import EstadoComanda, EstadoPedido
from app.features.pedidos.schemas_ventas import EntregaIn, EntregaOut, VentaOut
from app.features.pedidos.service import (
    detalle,
    pedido_bloqueado,
    validar_comanda,
    validar_pedido,
)
from app.features.usuarios.schemas import PerfilOut

P, C = EstadoPedido, EstadoComanda


async def registrar_entrega(usuario: PerfilOut, pedido_id: UUID, datos: EntregaIn) -> EntregaOut:
    """CUS-26. Sin ítems entrega todo lo pendiente; con ítems, una entrega parcial deja el
    pedido CONFIRMADO y la comanda LISTA hasta completar (decisión de la fase 5)."""
    async with db.transaction() as conn:
        pedido = await pedido_bloqueado(conn, pedido_id)
        validar_pedido(P(pedido["estado"]), P.ENTREGADO)
        comanda = await repository.obtener_comanda(conn, pedido_id=pedido_id)
        if comanda is None or comanda["estado"] != C.LISTA:
            raise ReglaNegocio(f"La comanda de {pedido['codigo']} debe estar Lista para entregar.")

        items = {i["producto_id"]: i for i in await repository.items(conn, pedido_id)}
        pendiente = {p: Decimal(i["cantidad"] - i["cantidad_entregada"]) for p, i in items.items()}
        if datos.items:
            lineas = [(i.producto_id, i.cantidad) for i in datos.items]
            for producto, cantidad in lineas:
                if producto not in items:
                    raise ReglaNegocio("Hay productos que no están en el pedido.")
                if cantidad > pendiente[producto]:
                    raise ReglaNegocio(
                        f"De {items[producto]['producto']} solo falta entregar "
                        f"{pendiente[producto].normalize():f}."
                    )
        else:
            lineas = [(p, n) for p, n in pendiente.items() if n > 0]

        venta = await ventas_repository.venta_de_pedido(conn, pedido_id)
        venta_id = (
            venta["id"]
            if venta
            else await ventas_repository.insertar_venta(conn, pedido_id, pedido["cliente_id"])
        )
        for producto, cantidad in sorted(lineas):
            item = items[producto]
            await inventario.despachar_reservado(
                conn,
                producto,
                cantidad,
                OrigenMovimiento.ENTREGA,
                pedido_id,
                usuario.id,
                f"Entrega de {pedido['codigo']}",
            )
            await ventas_repository.sumar_entregada(conn, item["id"], cantidad)
            await ventas_repository.sumar_venta_item(
                conn, venta_id, producto, cantidad, item["precio_unitario"]
            )
        venta_fila = await ventas_repository.recalcular_venta(conn, venta_id)

        if all(pendiente[p] - dict(lineas).get(p, Decimal(0)) <= 0 for p in items):
            validar_comanda(C.LISTA, C.ENTREGADA)
            await repository.cambiar_estado_pedido(conn, pedido_id, P.ENTREGADO)
            await repository.cambiar_estado_comanda(conn, comanda["id"], C.ENTREGADA, usuario.id)
        venta_items = await ventas_repository.items_de_venta(conn, venta_id)
        return EntregaOut(
            pedido=await detalle(conn, pedido_id),
            venta=VentaOut.model_validate({**venta_fila, "items": venta_items}),
        )
