from fastapi import APIRouter

from app.core.deps import UsuarioActual
from app.features.dashboard import service
from app.features.dashboard.schemas import DashboardAdminOut, DashboardTrabajadorOut
from app.features.usuarios.schemas import Rol

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard")
async def dashboard(usuario: UsuarioActual) -> DashboardAdminOut | DashboardTrabajadorOut:
    """CUS-19: el Administrador ve indicadores con montos; el Trabajador, sus tareas."""
    if usuario.rol is Rol.ADMINISTRADOR:
        return await service.admin()
    return await service.trabajador()
