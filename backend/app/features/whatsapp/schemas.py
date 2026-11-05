"""Payload de la WhatsApp Cloud API: solo los campos que usa el webhook (el resto se ignora)."""

from dataclasses import dataclass
from datetime import datetime

from pydantic import BaseModel, Field


class _Texto(BaseModel):
    body: str = ""


class _Adjunto(BaseModel):
    caption: str | None = None


class MensajeMeta(BaseModel):
    id: str
    from_: str = Field(alias="from")
    timestamp: int = 0
    type: str = "unknown"
    text: _Texto | None = None
    image: _Adjunto | None = None
    video: _Adjunto | None = None
    document: _Adjunto | None = None


class _Valor(BaseModel):
    # Las notificaciones de estado (`statuses`) no traen `messages` (Q-71).
    messages: list[MensajeMeta] = []


class _Cambio(BaseModel):
    field: str = ""
    value: _Valor = _Valor()


class _Entrada(BaseModel):
    changes: list[_Cambio] = []


class NotificacionMeta(BaseModel):
    entry: list[_Entrada] = []


@dataclass(frozen=True)
class MensajeEntrante:
    wa_message_id: str
    telefono: str  # E.164
    texto: str  # texto o etiqueta de BR-021, sin hora
    enviado_en: datetime
