import hashlib
import hmac
import json
from collections.abc import Iterator

import pytest
from pydantic import SecretStr

from app.core.config import Settings, get_settings
from app.main import app

SECRETO = "secreto-de-prueba"
TOKEN = "token-de-prueba"
RUTA = "/api/v1/webhook/whatsapp"


@pytest.fixture(autouse=True)
def config_whatsapp() -> Iterator[Settings]:
    """La API usa estas credenciales en lugar de las del .env."""
    config = get_settings().model_copy(
        update={
            "whatsapp_app_secret": SecretStr(SECRETO),
            "whatsapp_verify_token": SecretStr(TOKEN),
        }
    )
    app.dependency_overrides[get_settings] = lambda: config
    yield config
    app.dependency_overrides.pop(get_settings, None)


def firmar(cuerpo: bytes, secreto: str = SECRETO) -> str:
    return "sha256=" + hmac.new(secreto.encode(), cuerpo, hashlib.sha256).hexdigest()


def mensaje(
    wa_id: str, telefono: str, texto: str | None = "hola", *, tipo: str = "text", ts: int = 0
) -> dict[str, object]:
    m: dict[str, object] = {"id": wa_id, "from": telefono, "timestamp": str(ts), "type": tipo}
    if tipo == "text":
        m["text"] = {"body": texto}
    else:
        m[tipo] = {"id": "media-1"}
    return m


def notificacion(*mensajes: dict[str, object], statuses: bool = False) -> bytes:
    valor: dict[str, object] = {"messaging_product": "whatsapp", "metadata": {"x": 1}}
    if mensajes:
        valor["messages"] = list(mensajes)
    if statuses:
        valor["statuses"] = [{"id": "wamid.estado", "status": "read"}]
    cuerpo = {
        "object": "whatsapp_business_account",
        "entry": [{"id": "1", "changes": [{"field": "messages", "value": valor}]}],
    }
    return json.dumps(cuerpo).encode()
