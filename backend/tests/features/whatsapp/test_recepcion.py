"""POST /webhook/whatsapp: firma (RNF-04), idempotencia (BR-021) y borradores (Q-69 a Q-71)."""

from httpx import AsyncClient, Response

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.pedidos.conftest import CrearCliente
from tests.features.whatsapp.conftest import (
    RUTA,
    borradores_de,
    firmar,
    mensaje,
    mensajes_de,
    notificacion,
    telefono_nuevo,
    wa_id,
)


async def enviar(client: AsyncClient, cuerpo: bytes, firma: str | None = None) -> Response:
    cabeceras = {"Content-Type": "application/json"}
    cabeceras["X-Hub-Signature-256"] = firma if firma is not None else firmar(cuerpo)
    return await client.post(RUTA, content=cuerpo, headers=cabeceras)


async def test_rnf04_sin_firma_401_y_nada_guardado(client: AsyncClient, db_conn: Conn) -> None:
    tel = telefono_nuevo()
    cuerpo = notificacion(mensaje(wa_id(), tel))
    res = await client.post(RUTA, content=cuerpo, headers={"Content-Type": "application/json"})
    assert res.status_code == 401
    assert res.json()["error"]["codigo"] == "NO_AUTENTICADO"
    assert await mensajes_de(db_conn, tel) == []


async def test_rnf04_firma_alterada_401_y_nada_guardado(client: AsyncClient, db_conn: Conn) -> None:
    tel = telefono_nuevo()
    cuerpo = notificacion(mensaje(wa_id(), tel, "quiero 50 cajas"))
    firma = firmar(cuerpo)
    alterado = cuerpo.replace(b"50", b"90")
    assert (await enviar(client, alterado, firma)).status_code == 401
    assert (await enviar(client, cuerpo, firmar(cuerpo, "otro-secreto"))).status_code == 401
    assert (await enviar(client, cuerpo, "sha256=abc")).status_code == 401
    assert await mensajes_de(db_conn, tel) == []


async def test_br021_mismo_mensaje_3_veces_un_solo_borrador(
    client: AsyncClient, db_conn: Conn
) -> None:
    tel = telefono_nuevo()
    cuerpo = notificacion(mensaje(wa_id(), tel, "quiero 50 cajas"))
    for _ in range(3):
        assert (await enviar(client, cuerpo)).status_code == 200
    borradores = await borradores_de(db_conn, tel)
    assert len(borradores) == 1
    assert borradores[0]["mensajes"] == 1
    assert borradores[0]["texto_original"].count("quiero 50 cajas") == 1


async def test_br021_cliente_conocido_queda_asignado(
    client: AsyncClient, db_conn: Conn, crear_cliente: CrearCliente
) -> None:
    cliente = await crear_cliente()
    cur = await db_conn.execute("select telefono from public.clientes where id = %s", (cliente,))
    fila = await cur.fetchone()
    assert fila is not None
    tel = fila["telefono"].removeprefix("+")
    await enviar(client, notificacion(mensaje(wa_id(), tel, "hola", ts=1_767_268_800)))
    [borrador] = await borradores_de(db_conn, tel)
    assert borrador["cliente_id"] == cliente
    assert (borrador["origen"], borrador["estado"]) == ("WHATSAPP", "BORRADOR")
    assert borrador["creado_por"] is None
    # 2026-01-01 12:00 UTC = 07:00 en Lima.
    assert borrador["texto_original"] == "[07:00] hola"


async def test_br021_numero_desconocido_borrador_sin_cliente(
    client: AsyncClient, db_conn: Conn
) -> None:
    tel = telefono_nuevo()
    await enviar(client, notificacion(mensaje(wa_id(), tel)))
    [borrador] = await borradores_de(db_conn, tel)
    assert borrador["cliente_id"] is None


async def test_q69_mensajes_seguidos_se_agregan_al_mismo_borrador(
    client: AsyncClient, db_conn: Conn
) -> None:
    tel = telefono_nuevo()
    await enviar(client, notificacion(mensaje(wa_id(), tel, "hola")))
    await enviar(
        client,
        notificacion(mensaje(wa_id(), tel, "quiero 50 cajas"), mensaje(wa_id(), tel, "sábado")),
    )
    [borrador] = await borradores_de(db_conn, tel)
    assert borrador["mensajes"] == 3
    lineas = borrador["texto_original"].split("\n")
    assert [linea.split("] ", 1)[1] for linea in lineas] == ["hola", "quiero 50 cajas", "sábado"]


async def test_q69_fuera_de_la_ventana_crea_otro_borrador(
    client: AsyncClient, db_conn: Conn
) -> None:
    tel = telefono_nuevo()
    await enviar(client, notificacion(mensaje(wa_id(), tel, "hola")))
    [viejo] = await borradores_de(db_conn, tel)
    await db_conn.execute(
        "update public.pedidos set creado_en = now() - interval '3 hours' where id = %s",
        (viejo["id"],),
    )
    await enviar(client, notificacion(mensaje(wa_id(), tel, "otro pedido")))
    borradores = await borradores_de(db_conn, tel)
    assert len(borradores) == 2
    assert borradores[0]["texto_original"].endswith("hola")
    assert borradores[1]["texto_original"].endswith("otro pedido")


async def test_q69_borrador_ya_confirmado_no_recibe_mas_texto(
    client: AsyncClient, db_conn: Conn, crear_cliente: CrearCliente
) -> None:
    tel = telefono_nuevo()
    await enviar(client, notificacion(mensaje(wa_id(), tel, "hola")))
    [previo] = await borradores_de(db_conn, tel)
    await db_conn.execute(
        "update public.pedidos set estado = 'CANCELADO', motivo_cancelacion = 'x' where id = %s",
        (previo["id"],),
    )
    await enviar(client, notificacion(mensaje(wa_id(), tel, "nuevo")))
    assert len(await borradores_de(db_conn, tel)) == 2


async def test_q70_audio_se_guarda_como_etiqueta(client: AsyncClient, db_conn: Conn) -> None:
    tel = telefono_nuevo()
    imagen = mensaje(wa_id(), tel, tipo="image")
    imagen["image"] = {"id": "m", "caption": "así"}
    await enviar(client, notificacion(mensaje(wa_id(), tel, tipo="audio"), imagen))
    textos = sorted(m["texto"] for m in await mensajes_de(db_conn, tel))
    assert textos == ["[audio]", "[imagen] así"]
    [borrador] = await borradores_de(db_conn, tel)
    assert "] [audio]" in borrador["texto_original"]


async def test_q71_notificacion_de_estado_se_ignora(client: AsyncClient, db_conn: Conn) -> None:
    cur = await db_conn.execute("select count(*) as n from public.mensajes_whatsapp")
    antes = await cur.fetchone()
    res = await enviar(client, notificacion(statuses=True))
    assert res.status_code == 200
    cur = await db_conn.execute("select count(*) as n from public.mensajes_whatsapp")
    assert await cur.fetchone() == antes


async def test_rnf06_json_ilegible_con_firma_valida_responde_200(client: AsyncClient) -> None:
    assert (await enviar(client, b"no es json")).status_code == 200


async def test_br027_borrador_de_numero_desconocido_se_puede_cancelar(
    client: AsyncClient, db_conn: Conn, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    tel = telefono_nuevo()
    await enviar(client, notificacion(mensaje(wa_id(), tel, "spam")))
    [borrador] = await borradores_de(db_conn, tel)
    token = crear_token(await crear_usuario())
    res = await client.post(
        f"/api/v1/pedidos/{borrador['id']}/cancelar",
        headers=auth(token),
        json={"motivo": "No es un pedido"},
    )
    assert res.status_code == 200, res.text
    assert res.json()["estado"] == "CANCELADO"
