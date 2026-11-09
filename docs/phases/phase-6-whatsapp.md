# Fase 6 · Pedidos por WhatsApp

**Objetivo:** recibir los mensajes de los clientes por el webhook de la WhatsApp Cloud API y convertirlos en pedidos borrador, de forma segura, no bloqueante e idempotente.

**Depende de:** fase 5. **Casos de uso:** CUS-22. **RNF:** 04, 06, 08, 10.
**Reglas:** BR-021.
**Fuera:** enviar mensajes o respuestas automáticas desde el sistema; interpretar el texto con IA (se puede evaluar después).

## Archivos
`supabase/migrations/0007_whatsapp.sql`, `backend/app/features/whatsapp/`, cambios en `frontend/src/features/pedidos/` (bandeja de borradores).

## Tareas
- [x] **6.1 Migración (1 h).** `mensajes_whatsapp` con índice único en `wa_message_id`.
- [x] **6.2 Verificación del webhook (1 h).** `GET /webhook/whatsapp`: compara `hub.verify_token` con `WHATSAPP_VERIFY_TOKEN` y devuelve `hub.challenge`.
- [x] **6.3 Recepción (2–3 h).** `POST /webhook/whatsapp`: valida `X-Hub-Signature-256` (HMAC-SHA256 del cuerpo crudo con `WHATSAPP_APP_SECRET`, comparación en tiempo constante), responde 200 de inmediato y procesa con `BackgroundTasks`: inserta el mensaje (si el id ya existe, termina), busca el cliente por teléfono normalizado (E.164) y crea el pedido `BORRADOR` con `texto_original`.
- [x] **6.4 Bandeja de borradores (2 h).** Pestaña "Borradores de WhatsApp" con contador en Realtime; el formulario de pedido muestra la burbuja con el mensaje original y, si no hay cliente, ofrece registrarlo con el número precargado.
- [ ] **6.5 Prueba con Meta (1–2 h).** Exponer el puerto 8000 del Codespace como público, registrar la URL en la app de Meta (modo desarrollo) y enviar un mensaje real desde un número de prueba. Documentar los pasos en `docs/whatsapp.md`.
  - [x] Pasos documentados en `docs/whatsapp.md` y prueba sin Meta con `backend/scripts/simular_webhook.py`.
  - [ ] Mensaje real desde Meta: pendiente de las credenciales de la app (lo hace MIKLAM siguiendo `docs/whatsapp.md`).

## Criterios de aceptación
1. Una notificación con firma alterada responde 401 y no crea nada.
2. La misma notificación enviada 3 veces crea un solo borrador.
3. El webhook responde en menos de 1 s aunque lleguen 20 mensajes seguidos.
4. Con el webhook apagado, el registro manual de pedidos sigue funcionando (RNF-10).

## Tests mínimos
Firma válida e inválida, idempotencia, cliente conocido y desconocido, respuesta inmediata (el procesamiento no se espera en el test de tiempo).

## Cierre (2026-11-09)
Contra el proyecto Supabase en la nube (R-04, Q-74): `npm run db:push -- --dry-run` → "Remote database is up to date" (0007 y 0008 aplicadas). `npm run check` en verde (91 tests de frontend; 222 de backend). Prueba en vivo con `npm run dev` y secretos temporales de desarrollo solo en el entorno del proceso (no en `.env`), firmando como Meta con `backend/scripts/simular_webhook.py`.

| Criterio | Verificación | Estado |
| --- | --- | --- |
| 1 | `test_rnf04_firma_alterada_401_y_nada_guardado` y `test_rnf04_sin_firma_401_y_nada_guardado`. En vivo: firma con otro secreto → 401; 0 mensajes y 0 pedidos de ese teléfono. | Cumplido |
| 2 | `test_br021_mismo_mensaje_3_veces_un_solo_borrador` y `test_br021_wa_message_id_es_unico` (SQL). En vivo: el mismo `wa_message_id` enviado 3 veces → 3 respuestas 200, 1 mensaje y 1 borrador. | Cumplido |
| 3 | `test_rnf06_responde_en_menos_de_1s_con_20_mensajes_seguidos`. En vivo: 20 mensajes seguidos, máximo 4 ms y promedio 2 ms por respuesta; los 21 mensajes quedaron guardados en segundo plano y agrupados en un solo borrador (Q-69). | Cumplido |
| 4 | `test_rnf10_webhook_apagado_503_y_pedido_manual_funciona`. En vivo sin secretos: POST → 503 `NO_DISPONIBLE`, GET → 403 y `POST /pedidos` con el token real del Trabajador → 201 (PED-000543, MANUAL), luego cancelado. | Cumplido |

Otras comprobaciones:
- Navegador (Playwright + Chromium fuera del proyecto, Trabajador a 1440 px): con "Borradores de WhatsApp" abierta, un mensaje simulado subió el contador de 5 a 6 en 1.3 s sin recargar (Realtime). Sin errores de JavaScript.
- Los borradores creados por la prueba (PED-000542, PED-000544) se cancelaron con motivo.
- **6.5 pendiente de MIKLAM:** `WHATSAPP_APP_SECRET` y `WHATSAPP_VERIFY_TOKEN` están vacíos; el mensaje real desde Meta se hace siguiendo `docs/whatsapp.md` cuando existan las credenciales de la app. No bloquea la fase 7 (decisión del usuario, 2026-11-09); queda como pendiente para la fase 8 (criterio 4: el webhook de Meta apunta a producción).
