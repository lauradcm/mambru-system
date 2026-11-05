from uuid import UUID

from app.core import db
from app.core.errors import NoEncontrado, ReglaNegocio
from app.features.usuarios import repository
from app.features.usuarios.schemas import PerfilOut, Rol, UsuarioPatchIn


async def obtener_perfil(perfil_id: UUID) -> PerfilOut | None:
    async with db.transaction() as conn:
        fila = await repository.obtener_perfil(conn, perfil_id)
    return PerfilOut.model_validate(fila) if fila else None


async def actualizar_usuario(
    actor: PerfilOut, perfil_id: UUID, cambios: UsuarioPatchIn
) -> PerfilOut:
    """BR-005: solo el Administrador cambia rol o estado; nunca el suyo propio a la baja."""
    if perfil_id == actor.id and (
        cambios.activo is False
        or (cambios.rol is not None and cambios.rol is not Rol.ADMINISTRADOR)
    ):
        raise ReglaNegocio("No puedes desactivarte ni quitarte el rol de Administrador.")

    async with db.transaction() as conn:
        fila = await repository.actualizar_perfil(
            conn, perfil_id, cambios.model_dump(exclude_none=True)
        )
    if fila is None:
        raise NoEncontrado("El usuario no existe.")
    return PerfilOut.model_validate(fila)
