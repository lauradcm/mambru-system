from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel, model_validator


class Rol(StrEnum):
    """BR-001: solo existen dos roles (enum `rol_usuario`)."""

    ADMINISTRADOR = "ADMINISTRADOR"
    TRABAJADOR = "TRABAJADOR"


class PerfilOut(BaseModel):
    id: UUID
    nombre: str
    correo: str
    rol: Rol
    activo: bool


class UsuarioPatchIn(BaseModel):
    rol: Rol | None = None
    activo: bool | None = None

    @model_validator(mode="after")
    def _al_menos_un_cambio(self) -> UsuarioPatchIn:
        if self.rol is None and self.activo is None:
            raise ValueError("Indica el rol o el estado a cambiar.")
        return self
