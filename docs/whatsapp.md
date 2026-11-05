# Conectar WhatsApp Cloud API desde el Codespace (fase 6)

El webhook recibe los mensajes de los clientes y crea pedidos `BORRADOR` (CUS-22, BR-021). Esta guía conecta una app de Meta en **modo desarrollo** con la API que corre en el Codespace. Para probar sin Meta, salta a [Probar sin Meta](#probar-sin-meta).

## 1. Crear la app en Meta
1. Entra a <https://developers.facebook.com/apps> → **Crear app** → tipo **Empresa** (Business).
2. En el panel de la app, agrega el producto **WhatsApp** → **Configurar**. Meta asigna un **número de prueba** y una cuenta de WhatsApp Business de prueba.
3. En **WhatsApp → Configuración de la API**, en "Para", agrega y verifica el celular desde el que vas a escribir (máximo 5 destinatarios de prueba). Solo esos números pueden enviar mensajes al número de prueba mientras la app esté en desarrollo.

## 2. Configurar las variables
1. **Configuración de la app → Básica → Clave secreta de la app** → **Mostrar**. Cópiala en `backend/.env`:
   ```
   WHATSAPP_APP_SECRET=<clave secreta de la app>
   ```
2. Elige un texto largo y aleatorio como token de verificación (por ejemplo, `openssl rand -hex 24`) y ponlo en `backend/.env`:
   ```
   WHATSAPP_VERIFY_TOKEN=<tu token>
   ```
3. Reinicia la API (`npm run dev`). Si cualquiera de las dos variables está vacía, el webhook queda **apagado**: el GET responde 403 y el POST 503; el resto del sistema funciona igual (RNF-10, Q-73).

## 3. Exponer el puerto 8000
1. En VS Code, pestaña **Puertos** → fila `8000` → clic derecho → **Visibilidad del puerto → Pública**.
2. Copia la dirección reenviada. La URL de callback es:
   ```
   https://<codespace>-8000.app.github.dev/api/v1/webhook/whatsapp
   ```
3. Comprueba que responde (debe devolver `hola`):
   ```bash
   curl "https://<codespace>-8000.app.github.dev/api/v1/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=<tu token>&hub.challenge=hola"
   ```

## 4. Registrar el webhook en Meta
1. **WhatsApp → Configuración → Webhook → Editar**.
2. **URL de devolución de llamada**: la URL del paso 3. **Token de verificación**: el valor de `WHATSAPP_VERIFY_TOKEN`. **Verificar y guardar**. Meta llama al `GET` y espera el `hub.challenge`.
3. En **Campos del webhook**, suscríbete a **`messages`** (solo ese).

## 5. Enviar un mensaje real
1. Desde el celular registrado como destinatario de prueba, escribe al número de prueba de Meta (por ejemplo, "Hola, quiero 50 cajas medianas para el sábado").
2. En el ERP: **Pedidos → Borradores de WhatsApp**. El borrador aparece sin recargar (Realtime) con el mensaje original. Si el celular no es de un cliente, el formulario ofrece **Registrar cliente** con el número precargado.
3. Si no aparece, revisa la terminal de la API: con firma inválida verás `401` (revisa `WHATSAPP_APP_SECRET`); los errores de procesamiento se registran en el log y nunca se devuelven a Meta.

Comportamiento (BR-021, Q-69 a Q-72): mensajes del mismo número dentro de 2 horas se agregan al mismo borrador; audios, imágenes, ubicaciones, etc. se guardan como `[audio]`, `[imagen]`…; los estados de entrega y lecturas se ignoran; el mismo mensaje reenviado por Meta no se procesa dos veces.

## Probar sin Meta
Con la API corriendo y `WHATSAPP_APP_SECRET` definido, `backend/scripts/simular_webhook.py` firma un payload como lo haría Meta:
```bash
cd backend
uv run python -m scripts.simular_webhook --telefono 51987654321 --texto "quiero 50 cajas"
uv run python -m scripts.simular_webhook --id wamid.prueba-1   # repítelo: un solo borrador
uv run python -m scripts.simular_webhook --tipo audio            # se guarda como [audio]
uv run python -m scripts.simular_webhook --firma-invalida       # 401, no se guarda nada
```
`--url` apunta a otra API (por defecto `http://localhost:8000/api/v1/webhook/whatsapp`).

## ⚠️ Al terminar
- **Vuelve el puerto 8000 a Privado.** Mientras sea público, cualquiera con la URL llega a la API (los endpoints de negocio siguen exigiendo JWT y el webhook su firma, pero no hay motivo para dejarlo abierto).
- **La URL cambia si creas otro Codespace** (o si el nombre del Codespace cambia): vuelve a registrar el webhook en Meta (paso 4).
- El token de acceso temporal de Meta (24 h) solo sirve para *enviar* mensajes, que esta fase no hace; el webhook no lo necesita.
- Nunca subas `WHATSAPP_APP_SECRET` al repositorio: va solo en `backend/.env`.
