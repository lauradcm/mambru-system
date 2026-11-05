from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, status

from app.core.deps import require_role
from app.features.inventario import catalogo, service
from app.features.inventario.schemas import DisenoOut, MovimientoIn, MovimientoOut
from app.features.usuarios.schemas import PerfilOut, Rol

router = APIRouter(prefix="/inventario", tags=["inventario"])
productos_router = APIRouter(prefix="/productos", tags=["inventario"])


# Q-05: el Trabajador registra entradas, salidas y ajustes por conteo físico (con motivo).
@router.post("/movimientos", status_code=status.HTTP_201_CREATED)
async def registrar_movimiento(
    datos: MovimientoIn,
    usuario: Annotated[PerfilOut, Depends(require_role(Rol.TRABAJADOR))],
) -> MovimientoOut:
    return await service.registrar_movimiento(usuario, datos)


# BR-018: el Administrador avisa que cambió el diseño; el contador de lotes vuelve a 0.
@productos_router.post("/{producto_id}/diseno-renovado")
async def diseno_renovado(
    producto_id: UUID,
    _: Annotated[PerfilOut, Depends(require_role(Rol.ADMINISTRADOR))],
) -> DisenoOut:
    producto = await catalogo.renovar_diseno(producto_id)
    return DisenoOut(
        id=producto.id,
        nombre=producto.nombre,
        es_impreso=producto.es_impreso,
        lotes_desde_cambio_diseno=producto.lotes_desde_cambio_diseno,
    )
