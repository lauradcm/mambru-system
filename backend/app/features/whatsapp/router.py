"""Webhook de la WhatsApp Cloud API (CUS-22). Sin JWT: Meta se autentica con su firma."""

from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, Query, Request
from fastapi.responses import PlainTextResponse

from app.core.config import Settings, get_settings
from app.core.errors import NoAutenticado, NoDisponible, SinPermiso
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


@router.post("")
async def recibir(request: Request, tareas: BackgroundTasks, config: Config) -> dict[str, bool]:
    secreto = config.whatsapp_app_secret.get_secret_value()
    if not secreto:
        raise NoDisponible("El webhook de WhatsApp está apagado.")  # Q-73
    # La firma se calcula sobre los bytes exactos: leerlos antes de interpretar el JSON.
    cuerpo = await request.body()
    if not service.firma_valida(cuerpo, request.headers.get("X-Hub-Signature-256"), secreto):
        raise NoAutenticado("Firma de WhatsApp inválida.")
    mensajes = service.extraer_mensajes(cuerpo)
    if mensajes:
        # RNF-06: Meta reintenta si no recibe 200 a tiempo; el trabajo va después de responder.
        tareas.add_task(service.procesar, mensajes)
    return {"ok": True}
