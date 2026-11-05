from functools import lru_cache
from typing import Annotated

from pydantic import SecretStr, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    """Configuración desde variables de entorno o `backend/.env` (ver `.env.example`)."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = ""
    supabase_url: str = ""
    supabase_secret_key: SecretStr = SecretStr("")
    # Solo para los tests de integración que llaman a Supabase como lo haría el navegador.
    supabase_publishable_key: str = ""
    jwt_audience: str = "authenticated"
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:5173"]
    whatsapp_app_secret: SecretStr = SecretStr("")
    whatsapp_verify_token: SecretStr = SecretStr("")

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _separar_por_comas(cls, valor: object) -> object:
        # En el .env se escribe "a,b" en vez de JSON, que es más fácil de editar.
        if isinstance(valor, str):
            return [origen.strip() for origen in valor.split(",") if origen.strip()]
        return valor


@lru_cache
def get_settings() -> Settings:
    return Settings()
