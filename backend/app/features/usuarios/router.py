from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.deps import UsuarioActual, require_role
from app.features.usuarios import service
from app.features.usuarios.schemas import PerfilOut, Rol, UsuarioPatchIn

router = APIRouter(tags=["usuarios"])


@router.get("/me")
async def me(usuario: UsuarioActual) -> PerfilOut:
    return usuario


@router.patch("/usuarios/{perfil_id}")
async def actualizar_usuario(
    perfil_id: UUID,
    cambios: UsuarioPatchIn,
    admin: Annotated[PerfilOut, Depends(require_role(Rol.ADMINISTRADOR))],
) -> PerfilOut:
    return await service.actualizar_usuario(admin, perfil_id, cambios)
