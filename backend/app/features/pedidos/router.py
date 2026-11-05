from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, status

from app.core.deps import require_role
from app.features.pedidos import confirmacion, service
from app.features.pedidos.schemas import ConfirmacionOut, PedidoIn, PedidoOut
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
