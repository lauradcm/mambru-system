from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.core.deps import require_role
from app.features.inventario import service
from app.features.inventario.schemas import MovimientoIn, MovimientoOut
from app.features.usuarios.schemas import PerfilOut, Rol

router = APIRouter(prefix="/inventario", tags=["inventario"])


# Q-05: el Trabajador registra entradas, salidas y ajustes por conteo físico (con motivo).
@router.post("/movimientos", status_code=status.HTTP_201_CREATED)
async def registrar_movimiento(
    datos: MovimientoIn,
    usuario: Annotated[PerfilOut, Depends(require_role(Rol.TRABAJADOR))],
) -> MovimientoOut:
    return await service.registrar_movimiento(usuario, datos)
