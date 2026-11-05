"""Simula una notificación de Meta firmada para probar el webhook sin Meta (fase 6).

Uso (desde backend/, con la API corriendo):
    uv run python -m scripts.simular_webhook --telefono 51987654321 --texto "quiero 50 cajas"
    uv run python -m scripts.simular_webhook --id wamid.repetido   # ejecútalo dos veces
    uv run python -m scripts.simular_webhook --tipo audio
    uv run python -m scripts.simular_webhook --firma-invalida      # debe responder 401

Firma con WHATSAPP_APP_SECRET de backend/.env, igual que Meta (docs/whatsapp.md).
"""

import argparse
import hashlib
import hmac
import json
import sys
import time
import uuid

import httpx

from app.core.config import get_settings

URL = "http://localhost:8000/api/v1/webhook/whatsapp"


def payload(telefono: str, texto: str, wa_id: str, tipo: str) -> dict[str, object]:
    mensaje: dict[str, object] = {
        "from": telefono,
        "id": wa_id,
        "timestamp": str(int(time.time())),
        "type": tipo,
    }
    mensaje[tipo] = {"body": texto} if tipo == "text" else {"id": "media-simulada"}
    valor = {
        "messaging_product": "whatsapp",
        "metadata": {"display_phone_number": "15550000000", "phone_number_id": "0"},
        "contacts": [{"profile": {"name": "Simulado"}, "wa_id": telefono}],
        "messages": [mensaje],
    }
    return {
        "object": "whatsapp_business_account",
        "entry": [{"id": "0", "changes": [{"field": "messages", "value": valor}]}],
    }


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    p.add_argument("--telefono", default="51987654321", help="como lo envía Meta: solo dígitos")
    p.add_argument("--texto", default="Hola, quiero 50 cajas medianas para el sábado")
    p.add_argument("--id", default=None, help="wa_message_id (repítelo para probar BR-021)")
    p.add_argument("--tipo", default="text", help="text, audio, image, location, sticker…")
    p.add_argument("--firma-invalida", action="store_true", help="firma con otro secreto")
    p.add_argument("--url", default=URL)
    args = p.parse_args()

    secreto = get_settings().whatsapp_app_secret.get_secret_value()
    if not secreto:
        print("Falta WHATSAPP_APP_SECRET en backend/.env", file=sys.stderr)
        return 1
    wa_id = args.id or f"wamid.simulado.{uuid.uuid4().hex}"
    cuerpo = json.dumps(payload(args.telefono, args.texto, wa_id, args.tipo)).encode()
    clave = (secreto + "-alterado") if args.firma_invalida else secreto
    firma = "sha256=" + hmac.new(clave.encode(), cuerpo, hashlib.sha256).hexdigest()

    inicio = time.perf_counter()
    res = httpx.post(
        args.url,
        content=cuerpo,
        headers={"Content-Type": "application/json", "X-Hub-Signature-256": firma},
    )
    ms = (time.perf_counter() - inicio) * 1000
    print(f"{res.status_code} en {ms:.0f} ms · {wa_id}\n{res.text}")
    return 0 if res.is_success else 1


if __name__ == "__main__":
    sys.exit(main())
