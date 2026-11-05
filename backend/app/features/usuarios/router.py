from fastapi import APIRouter

from app.core.deps import UsuarioActual
from app.features.usuarios.schemas import PerfilOut

router = APIRouter(tags=["usuarios"])


@router.get("/me")
async def me(usuario: UsuarioActual) -> PerfilOut:
    return usuario
