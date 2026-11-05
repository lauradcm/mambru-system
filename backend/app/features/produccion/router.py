from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, status

from app.core.deps import require_role
from app.features.produccion import avance, mermas, service
from app.features.produccion.schemas import (
    AvanceOut,
    ConsumoIn,
    LoteCreadoOut,
    LoteIn,
    LoteOut,
    MermaIn,
    MermaOut,
    Periodo,
    ProduccionIn,
)
from app.features.usuarios.schemas import PerfilOut, Rol

router = APIRouter(tags=["produccion"])

Trabajador = Annotated[PerfilOut, Depends(require_role(Rol.TRABAJADOR))]
Administrador = Annotated[PerfilOut, Depends(require_role(Rol.ADMINISTRADOR))]


@router.post("/lotes", status_code=status.HTTP_201_CREATED)
async def crear_lote(datos: LoteIn, usuario: Trabajador) -> LoteCreadoOut:
    return await service.crear_lote(usuario, datos)


@router.post("/lotes/{lote_id}/consumo")
async def registrar_consumo(lote_id: UUID, datos: ConsumoIn, usuario: Trabajador) -> LoteOut:
    return await service.registrar_consumo(usuario, lote_id, datos)


@router.post("/lotes/{lote_id}/produccion")
async def registrar_produccion(lote_id: UUID, datos: ProduccionIn, usuario: Trabajador) -> LoteOut:
    return await service.registrar_produccion(usuario, lote_id, datos)


@router.post("/mermas", status_code=status.HTTP_201_CREATED)
async def registrar_merma(datos: MermaIn, usuario: Trabajador) -> MermaOut:
    return await mermas.registrar_merma(usuario, datos)


@router.get("/produccion/avance")
async def avance_produccion(periodo: Periodo, _: Administrador) -> list[AvanceOut]:
    return await avance.avance(periodo)
