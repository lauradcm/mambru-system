"""Cancelación (BR-027) y devoluciones (BR-028)."""

from decimal import Decimal
from uuid import UUID

from app.core import db
from app.core.errors import ReglaNegocio
from app.features.inventario import service as inventario
from app.features.inventario.schemas import OrigenMovimiento, TipoItem
from app.features.pedidos import repository, ventas_repository
from app.features.pedidos.schemas import EstadoComanda, EstadoPedido, PedidoOut
from app.features.pedidos.schemas_ventas import Destino, DevolucionIn, DevolucionOut
from app.features.pedidos.service import (
    detalle,
    pedido_bloqueado,
    validar_comanda,
    validar_pedido,
)
from app.features.produccion import mermas
from app.features.usuarios.schemas import PerfilOut


async def cancelar(usuario: PerfilOut, pedido_id: UUID, motivo: str) -> PedidoOut:
    """CUS-28: desde BORRADOR o CONFIRMADO, con motivo; libera lo reservado y cancela la comanda.
    Un pedido ENTREGADO no se cancela (solo admite devolución)."""
    async with db.transaction() as conn:
        pedido = await pedido_bloqueado(conn, pedido_id)
        validar_pedido(EstadoPedido(pedido["estado"]), EstadoPedido.CANCELADO)
        items = await repository.items(conn, pedido_id)
        if any(i["cantidad_entregada"] > 0 for i in items):
            raise ReglaNegocio(
                f"El pedido {pedido['codigo']} ya tiene entregas: registra una devolución."
            )
        for item in sorted(items, key=lambda i: i["producto_id"]):
            retenido = Decimal(item["cantidad_reservada"] - item["cantidad_entregada"])
            if retenido > 0:
                await inventario.liberar(conn, item["producto_id"], retenido)
        comanda = await repository.obtener_comanda(conn, pedido_id=pedido_id)
        if comanda is not None:
            validar_comanda(EstadoComanda(comanda["estado"]), EstadoComanda.CANCELADA)
            await repository.cambiar_estado_comanda(
                conn, comanda["id"], EstadoComanda.CANCELADA, usuario.id
            )
        await repository.cambiar_estado_pedido(conn, pedido_id, EstadoPedido.CANCELADO, motivo)
        return await detalle(conn, pedido_id)


async def registrar_devolucion(
    usuario: PerfilOut, pedido_id: UUID, datos: DevolucionIn
) -> DevolucionOut:
    """CUS-29: solo pedidos ENTREGADO; cantidad ≤ entregado - ya devuelto. REINGRESO suma al
    stock (DEVOLUCION); MERMA solo registra la merma (ya salió en la entrega). La venta no
    cambia."""
    async with db.transaction() as conn:
        pedido = await pedido_bloqueado(conn, pedido_id)
        if pedido["estado"] != EstadoPedido.ENTREGADO:
            raise ReglaNegocio("Solo se devuelven productos de pedidos entregados.")
        items = {i["producto_id"]: i for i in await repository.items(conn, pedido_id)}
        devuelto = await ventas_repository.devuelto_por_producto(conn, pedido_id)
        for d in datos.items:
            item = items.get(d.producto_id)
            if item is None:
                raise ReglaNegocio("Hay productos que no están en el pedido.")
            maximo = Decimal(item["cantidad_entregada"]) - devuelto.get(d.producto_id, Decimal(0))
            if d.cantidad > maximo:
                raise ReglaNegocio(
                    f"De {item['producto']} se pueden devolver como máximo {maximo.normalize():f}."
                )

        fila = await ventas_repository.insertar_devolucion(
            conn,
            pedido_id,
            datos.motivo,
            [(d.producto_id, d.cantidad, d.destino) for d in datos.items],
            usuario.id,
        )
        causa = f"Devolución de {pedido['codigo']}: {datos.motivo}"
        for d in sorted(datos.items, key=lambda i: i.producto_id):
            if d.destino is Destino.REINGRESO:
                await inventario.entrada(
                    conn,
                    TipoItem.PRODUCTO,
                    d.producto_id,
                    d.cantidad,
                    OrigenMovimiento.DEVOLUCION,
                    fila["id"],
                    usuario.id,
                    causa,
                )
            else:
                await mermas.registrar_sin_salida(
                    conn,
                    tipo_item=TipoItem.PRODUCTO,
                    item_id=d.producto_id,
                    cantidad=d.cantidad,
                    causa=causa,
                    usuario_id=usuario.id,
                )
    return DevolucionOut.model_validate({**fila, "items": datos.items})
