import hashlib
import hmac
import json
from collections.abc import Iterator
from uuid import uuid4

import pytest
from psycopg.rows import DictRow
from pydantic import SecretStr

from app.core.config import Settings, get_settings
from app.main import app
from tests.conftest import Conn
from tests.features.pedidos.conftest import (  # noqa: F401 (fixtures reutilizados)
    crear_cliente,
    crear_material,
    crear_producto,
    insertar_producto,
)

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


def telefono_nuevo() -> str:
    """Solo dígitos, como lo envía Meta; único para no chocar con datos de la base."""
    return f"519{uuid4().int % 10**8:08d}"


def wa_id() -> str:
    return f"wamid.{uuid4().hex}"


async def borradores_de(conn: Conn, telefono: str) -> list[DictRow]:
    cur = await conn.execute(
        "select p.id, p.cliente_id, p.origen, p.estado, p.texto_original, p.creado_por, "
        "count(m.id) as mensajes "
        "from public.pedidos p join public.mensajes_whatsapp m on m.pedido_id = p.id "
        "where m.telefono = %s group by p.id order by p.creado_en",
        ("+" + telefono,),
    )
    return await cur.fetchall()


async def mensajes_de(conn: Conn, telefono: str) -> list[DictRow]:
    cur = await conn.execute(
        "select texto, pedido_id from public.mensajes_whatsapp where telefono = %s",
        ("+" + telefono,),
    )
    return await cur.fetchall()
