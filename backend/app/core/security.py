"""Verificación del JWT de Supabase por JWKS (sin el JWT secret heredado)."""

from dataclasses import dataclass
from functools import lru_cache
from typing import Any, Protocol
from uuid import UUID

import jwt
from anyio import to_thread
from jwt import PyJWKClient

from app.core.config import get_settings
from app.core.errors import NoAutenticado

# Algoritmos asimétricos fijados: un token HS256 o "none" se rechaza aunque traiga un kid válido.
ALGORITMOS = ["ES256", "RS256"]


class ClienteJWKS(Protocol):
    def get_signing_key_from_jwt(self, token: str) -> Any: ...


@dataclass(frozen=True)
class Claims:
    sub: UUID
    email: str | None


class VerificadorJWT:
    def __init__(self, cliente_jwks: ClienteJWKS, audience: str, issuer: str) -> None:
        self._jwks = cliente_jwks
        self._audience = audience
        self._issuer = issuer

    async def verificar(self, token: str) -> Claims:
        try:
            # PyJWKClient descarga el JWKS con urllib (bloqueante): se ejecuta en un hilo.
            clave = await to_thread.run_sync(self._jwks.get_signing_key_from_jwt, token)
            payload = jwt.decode(
                token,
                clave.key,
                algorithms=ALGORITMOS,
                audience=self._audience,
                issuer=self._issuer,
                options={"require": ["exp", "sub", "aud", "iss"]},
            )
            return Claims(sub=UUID(payload["sub"]), email=payload.get("email"))
        except jwt.PyJWKClientConnectionError:
            raise  # Falla de red hacia Supabase: es un 500, no un problema del token.
        except (jwt.PyJWTError, ValueError) as exc:
            raise NoAutenticado("Tu sesión no es válida o venció. Vuelve a ingresar.") from exc


@lru_cache
def get_verificador() -> VerificadorJWT:
    settings = get_settings()
    base = settings.supabase_url.rstrip("/")
    cliente = PyJWKClient(f"{base}/auth/v1/.well-known/jwks.json", cache_keys=True, lifespan=600)
    return VerificadorJWT(cliente, audience=settings.jwt_audience, issuer=f"{base}/auth/v1")
