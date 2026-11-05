from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, status

from app.core.deps import require_role
from app.features.compras import service
from app.features.compras.schemas import (
    CompraIn,
    CompraOut,
    CompraPendienteOut,
    RecepcionIn,
    RecepcionOut,
)
from app.features.usuarios.schemas import PerfilOut, Rol

router = APIRouter(prefix="/compras", tags=["compras"])


@router.post("", status_code=status.HTTP_201_CREATED)
async def crear_compra(
    datos: CompraIn,
    usuario: Annotated[PerfilOut, Depends(require_role(Rol.ADMINISTRADOR))],
) -> CompraOut:
    return await service.crear_compra(usuario, datos)


# BR-004: el Trabajador recibe compras, pero esta respuesta no tiene precios (RNF-02).
@router.get("/pendientes")
async def listar_pendientes(
    _: Annotated[PerfilOut, Depends(require_role(Rol.TRABAJADOR))],
) -> list[CompraPendienteOut]:
    return await service.listar_pendientes()


@router.post("/{compra_id}/recepciones", status_code=status.HTTP_201_CREATED)
async def registrar_recepcion(
    compra_id: UUID,
    datos: RecepcionIn,
    usuario: Annotated[PerfilOut, Depends(require_role(Rol.TRABAJADOR))],
) -> RecepcionOut:
    return await service.registrar_recepcion(usuario, compra_id, datos)
