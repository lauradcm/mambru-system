"""RNF-06 (respuesta inmediata) y RNF-10 (el sistema funciona sin el webhook)."""

import time

import pytest
from httpx import AsyncClient
from pydantic import SecretStr

from app.core.config import Settings
from app.features.whatsapp import service
from app.features.whatsapp.schemas import MensajeEntrante
from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import CrearItem
from tests.features.pedidos.conftest import cuerpo_pedido
from tests.features.whatsapp.conftest import (
    RUTA,
    firmar,
    mensaje,
    mensajes_de,
    notificacion,
    telefono_nuevo,
    wa_id,
)


async def test_rnf06_responde_en_menos_de_1s_con_20_mensajes_seguidos(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    # El cliente de prueba espera las tareas en segundo plano: se reemplazan para medir
    # solo la respuesta, que es lo que Meta espera.
    recibidos: list[MensajeEntrante] = []

    async def _encolar(mensajes: list[MensajeEntrante]) -> None:
        recibidos.extend(mensajes)

    monkeypatch.setattr(service, "procesar", _encolar)
    tel = telefono_nuevo()
    for i in range(20):
        cuerpo = notificacion(mensaje(wa_id(), tel, f"mensaje {i}"))
        inicio = time.perf_counter()
        res = await client.post(
            RUTA,
            content=cuerpo,
            headers={"X-Hub-Signature-256": firmar(cuerpo), "Content-Type": "application/json"},
        )
        assert res.status_code == 200
        assert time.perf_counter() - inicio < 1
    assert len(recibidos) == 20


async def test_rnf10_webhook_apagado_503_y_pedido_manual_funciona(
    client: AsyncClient,
    db_conn: Conn,
    config_whatsapp: Settings,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_producto: CrearItem,
) -> None:
    config_whatsapp.whatsapp_app_secret = SecretStr("")
    tel = telefono_nuevo()
    cuerpo = notificacion(mensaje(wa_id(), tel))
    res = await client.post(RUTA, content=cuerpo, headers={"X-Hub-Signature-256": firmar(cuerpo)})
    assert res.status_code == 503
    assert res.json()["error"]["codigo"] == "NO_DISPONIBLE"
    assert await mensajes_de(db_conn, tel) == []

    token = crear_token(await crear_usuario())
    pedido = cuerpo_pedido({await crear_producto(): "1"})
    res = await client.post("/api/v1/pedidos", headers=auth(token), json=pedido)
    assert res.status_code == 201, res.text
    assert res.json()["origen"] == "MANUAL"
