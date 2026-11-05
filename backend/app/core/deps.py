from collections.abc import Awaitable, Callable
from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.errors import NoAutenticado, SinPermiso
from app.core.security import VerificadorJWT, get_verificador
from app.features.usuarios import service as usuarios_service
from app.features.usuarios.schemas import PerfilOut, Rol

_bearer = HTTPBearer(auto_error=False, description="JWT de la sesión de Supabase")


async def current_user(
    credenciales: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    verificador: Annotated[VerificadorJWT, Depends(get_verificador)],
) -> PerfilOut:
    """Usuario del token con rol y estado leídos de `perfiles` (401 token, 403 inactivo)."""
    if credenciales is None:
        raise NoAutenticado("Debes iniciar sesión.")
    claims = await verificador.verificar(credenciales.credentials)
    perfil = await usuarios_service.obtener_perfil(claims.sub)
    if perfil is None or not perfil.activo:
        raise SinPermiso("Tu cuenta está pendiente de aprobación.")
    return perfil


def require_role(*roles: Rol) -> Callable[..., Awaitable[PerfilOut]]:
    """BR-004: exige uno de los roles. El Administrador hereda todo lo del Trabajador."""

    async def dependencia(usuario: Annotated[PerfilOut, Depends(current_user)]) -> PerfilOut:
        if usuario.rol is not Rol.ADMINISTRADOR and usuario.rol not in roles:
            raise SinPermiso("No tienes permiso para esta acción.")
        return usuario

    return dependencia


UsuarioActual = Annotated[PerfilOut, Depends(current_user)]
