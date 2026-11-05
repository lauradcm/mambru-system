"""Webhook de WhatsApp (CUS-22, BR-021): firma, idempotencia y borradores.

Decisiones aprobadas en la fase 6: open-questions Q-69 a Q-73.
"""

import hashlib
import hmac
import logging
import re
from datetime import UTC, datetime, timedelta, timezone

from pydantic import SecretStr, ValidationError

from app.core import db
from app.features.pedidos import service as pedidos
from app.features.whatsapp import repository
from app.features.whatsapp.schemas import MensajeEntrante, MensajeMeta, NotificacionMeta

logger = logging.getLogger(__name__)

VENTANA = timedelta(hours=2)  # Q-69
# Perú no tiene horario de verano: un desfase fijo evita depender de tzdata.
LIMA = timezone(timedelta(hours=-5))
ETIQUETAS = {
    "audio": "[audio]",
    "voice": "[audio]",
    "image": "[imagen]",
    "video": "[video]",
    "document": "[documento]",
    "sticker": "[sticker]",
    "location": "[ubicación]",
    "contacts": "[contacto]",
}
_CELULAR_PE = re.compile(r"^\+519\d{8}$")


def suscripcion_valida(modo: str, token: str, esperado: SecretStr) -> bool:
    """Sin WHATSAPP_VERIFY_TOKEN el webhook está apagado y nadie se suscribe (Q-73)."""
    secreto = esperado.get_secret_value()
    return bool(secreto) and modo == "subscribe" and hmac.compare_digest(token, secreto)


def firma_valida(cuerpo: bytes, cabecera: str | None, secreto: str) -> bool:
    """RNF-04: HMAC-SHA256 del cuerpo crudo, comparado en tiempo constante."""
    if not cabecera:
        return False
    esperado = "sha256=" + hmac.new(secreto.encode(), cuerpo, hashlib.sha256).hexdigest()
    return hmac.compare_digest(cabecera.encode(), esperado.encode())


def normalizar_telefono(numero: str) -> str:
    """Q-72: Meta envía solo dígitos con código de país (51987654321)."""
    digitos = re.sub(r"\D", "", numero)
    if len(digitos) == 9 and digitos.startswith("9"):
        digitos = "51" + digitos
    return "+" + digitos


def texto_de(m: MensajeMeta) -> str:
    if m.type == "text" and m.text is not None:
        return m.text.body.strip() or "[mensaje vacío]"
    etiqueta = ETIQUETAS.get(m.type, "[mensaje no compatible]")
    adjunto = getattr(m, m.type, None) if m.type in {"image", "video", "document"} else None
    pie = (adjunto.caption or "").strip() if adjunto else ""
    return f"{etiqueta} {pie}" if pie else etiqueta


def extraer_mensajes(cuerpo: bytes) -> list[MensajeEntrante]:
    """Solo `messages`; los estados de entrega y lecturas se ignoran (Q-71)."""
    try:
        notificacion = NotificacionMeta.model_validate_json(cuerpo)
    except ValidationError:
        logger.warning("Webhook de WhatsApp: notificación firmada pero ilegible; se ignora.")
        return []
    return [
        MensajeEntrante(
            wa_message_id=m.id,
            telefono=normalizar_telefono(m.from_),
            texto=texto_de(m),
            enviado_en=datetime.fromtimestamp(m.timestamp, UTC)
            if m.timestamp
            else datetime.now(UTC),
        )
        for entrada in notificacion.entry
        for cambio in entrada.changes
        if cambio.field == "messages"
        for m in cambio.value.messages
    ]


async def procesar_mensaje(m: MensajeEntrante) -> None:
    """Una transacción por mensaje: guardar, y crear o ampliar el borrador (BR-021, Q-69)."""
    async with db.transaction() as conn:
        mensaje_id = await repository.insertar_mensaje(conn, m.wa_message_id, m.telefono, m.texto)
        if mensaje_id is None:
            return  # RNF-08: Meta reintenta; el mismo id no se procesa dos veces.
        await repository.bloquear_telefono(conn, m.telefono)
        linea = f"[{m.enviado_en.astimezone(LIMA):%H:%M}] {m.texto}"
        pedido_id = await repository.ultimo_pedido(conn, m.telefono)
        if pedido_id is None or not await pedidos.agregar_texto_borrador(
            conn, pedido_id, linea, VENTANA
        ):
            cliente_id = (
                await pedidos.cliente_por_telefono(conn, m.telefono)
                if _CELULAR_PE.match(m.telefono)
                else None
            )
            pedido_id = await pedidos.crear_borrador_whatsapp(conn, cliente_id, linea)
        await repository.enlazar(conn, mensaje_id, pedido_id)


async def procesar(mensajes: list[MensajeEntrante]) -> None:
    """En segundo plano (RNF-06): un error se registra y no afecta a los demás mensajes."""
    for m in mensajes:
        try:
            await procesar_mensaje(m)
        except Exception:
            logger.exception("Webhook de WhatsApp: no se pudo procesar %s", m.wa_message_id)
