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
