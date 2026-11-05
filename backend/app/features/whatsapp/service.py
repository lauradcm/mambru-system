"""Webhook de WhatsApp: verificación de Meta (BR-021)."""

import hmac

from pydantic import SecretStr


def suscripcion_valida(modo: str, token: str, esperado: SecretStr) -> bool:
    """Sin WHATSAPP_VERIFY_TOKEN el webhook está apagado y nadie se suscribe (Q-73)."""
    secreto = esperado.get_secret_value()
    return bool(secreto) and modo == "subscribe" and hmac.compare_digest(token, secreto)
