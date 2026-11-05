"""Webhook de la WhatsApp Cloud API (CUS-22). Sin JWT: Meta se autentica con su firma."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.responses import PlainTextResponse

from app.core.config import Settings, get_settings
from app.core.errors import SinPermiso
from app.features.whatsapp import service

router = APIRouter(prefix="/webhook/whatsapp", tags=["whatsapp"])

Config = Annotated[Settings, Depends(get_settings)]


@router.get("", response_class=PlainTextResponse)
async def verificar(
    config: Config,
    modo: Annotated[str, Query(alias="hub.mode")] = "",
    token: Annotated[str, Query(alias="hub.verify_token")] = "",
    challenge: Annotated[str, Query(alias="hub.challenge")] = "",
) -> str:
    """Meta llama a esta ruta al registrar la URL de callback y espera el challenge tal cual."""
    if not service.suscripcion_valida(modo, token, config.whatsapp_verify_token):
        raise SinPermiso("Token de verificación inválido.")
    return challenge
