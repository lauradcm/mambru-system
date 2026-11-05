from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, status

from app.core.deps import require_role
from app.features.pedidos import cancelacion, comandas, confirmacion, entregas, pagos, service
from app.features.pedidos.schemas import (
    ComandaEstadoIn,
    ComandaOut,
    ConfirmacionOut,
    PedidoIn,
    PedidoOut,
)
from app.features.pedidos.schemas_ventas import (
    CancelarIn,
    ComprobanteOut,
    DevolucionIn,
    DevolucionOut,
    EntregaIn,
    EntregaOut,
    PagoIn,
    PagoRegistradoOut,
)
from app.features.usuarios.schemas import PerfilOut, Rol

router = APIRouter(tags=["pedidos"])

Trabajador = Annotated[PerfilOut, Depends(require_role(Rol.TRABAJADOR))]


@router.post("/pedidos", status_code=status.HTTP_201_CREATED)
async def crear_pedido(datos: PedidoIn, usuario: Trabajador) -> PedidoOut:
    return await service.crear_pedido(usuario, datos)


@router.put("/pedidos/{pedido_id}")
async def editar_pedido(pedido_id: UUID, datos: PedidoIn, _: Trabajador) -> PedidoOut:
    return await service.editar_pedido(pedido_id, datos)


@router.post("/pedidos/{pedido_id}/confirmar")
async def confirmar_pedido(pedido_id: UUID, usuario: Trabajador) -> ConfirmacionOut:
    return await confirmacion.confirmar(usuario, pedido_id)


@router.post("/comandas/{comanda_id}/estado")
async def cambiar_estado_comanda(
    comanda_id: UUID, datos: ComandaEstadoIn, usuario: Trabajador
) -> ComandaOut:
    return await comandas.cambiar_estado(usuario, comanda_id, datos.estado)


@router.post("/pedidos/{pedido_id}/entrega")
async def registrar_entrega(
    pedido_id: UUID, usuario: Trabajador, datos: EntregaIn | None = None
) -> EntregaOut:
    # Sin cuerpo = entregar todo lo pendiente.
    return await entregas.registrar_entrega(usuario, pedido_id, datos or EntregaIn())


@router.post("/pedidos/{pedido_id}/pagos", status_code=status.HTTP_201_CREATED)
async def registrar_pago(pedido_id: UUID, datos: PagoIn, usuario: Trabajador) -> PagoRegistradoOut:
    return await pagos.registrar_pago(usuario, pedido_id, datos)


@router.get("/pedidos/{pedido_id}/comprobantes/{pago_id}")
async def obtener_comprobante(pedido_id: UUID, pago_id: UUID, _: Trabajador) -> ComprobanteOut:
    return await pagos.obtener_comprobante(pedido_id, pago_id)


@router.post("/pedidos/{pedido_id}/cancelar")
async def cancelar_pedido(pedido_id: UUID, datos: CancelarIn, usuario: Trabajador) -> PedidoOut:
    return await cancelacion.cancelar(usuario, pedido_id, datos.motivo)


@router.post("/pedidos/{pedido_id}/devoluciones", status_code=status.HTTP_201_CREATED)
async def registrar_devolucion(
    pedido_id: UUID, datos: DevolucionIn, usuario: Trabajador
) -> DevolucionOut:
    return await cancelacion.registrar_devolucion(usuario, pedido_id, datos)
