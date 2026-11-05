from uuid import UUID

from app.core import db
from app.features.usuarios import repository
from app.features.usuarios.schemas import PerfilOut


async def obtener_perfil(perfil_id: UUID) -> PerfilOut | None:
    async with db.transaction() as conn:
        fila = await repository.obtener_perfil(conn, perfil_id)
    return PerfilOut.model_validate(fila) if fila else None
