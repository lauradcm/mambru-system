# 04 · Contratos de la API (FastAPI)

Base: `/api/v1`. JSON en ambos sentidos. Todas las rutas, salvo `/health` y el webhook, exigen `Authorization: Bearer <JWT de Supabase>` y un perfil activo. El JWT se verifica con el JWKS del proyecto (`<SUPABASE_URL>/auth/v1/.well-known/jwks.json`, ES256/RS256, `aud = authenticated`, `iss = <SUPABASE_URL>/auth/v1`); el rol y el estado se leen de `perfiles` en cada petición. Columna **Rol**: A = Administrador, T = Trabajador (el Administrador hereda todo lo del Trabajador).

Las lecturas y el CRUD de catálogos no pasan por aquí: el frontend usa Supabase directo (ver `02-architecture.md`).

## Formato de error
```json
{ "error": { "codigo": "STOCK_INSUFICIENTE", "mensaje": "No hay stock suficiente de Caja mediana", "detalle": { "producto_id": "…", "disponible": 20 } } }
```
| HTTP | código | Cuándo |
| --- | --- | --- |
| 400 | `REGLA_NEGOCIO` | Viola una BR (mensaje explica cuál) |
| 400 | `TRANSICION_INVALIDA` | Cambio de estado no permitido (BR-024) |
| 401 | `NO_AUTENTICADO` | Falta token, token vencido o firma inválida |
| 403 | `SIN_PERMISO` | Rol insuficiente o perfil inactivo |
| 404 | `NO_ENCONTRADO` | El recurso no existe |
| 409 | `STOCK_INSUFICIENTE` | Una salida dejaría stock negativo (BR-009) |
| 409 | `CONFLICTO` | Duplicado o estado concurrente |
| 422 | `VALIDACION` | Payload inválido (detalle con campos de Pydantic) |
| 422 | `IMPORTACION_INVALIDA` | Histórico de ventas con filas inválidas: `detalle.filas_invalidas` = `[{ fila, motivo }]`; no se importa nada (BR-030) |
| 503 | `NO_DISPONIBLE` | Integración apagada: webhook de WhatsApp sin `WHATSAPP_APP_SECRET` (Q-73) |

## Endpoints
### Sistema
| Método y ruta | Rol | Cuerpo → Respuesta | Fase |
| --- | --- | --- | --- |
| `GET /health` | — | → `{ "ok": true }` | 0 |
| `GET /me` | T | → `{ id, nombre, correo, rol, activo }`. 401 si el token falta, está alterado, vencido o no es ES256/RS256 del JWKS; 403 si el perfil está inactivo ("Tu cuenta está pendiente de aprobación.") | 1 |

### Usuarios
| Método y ruta | Rol | Cuerpo → Respuesta | BR | Fase |
| --- | --- | --- | --- | --- |
| `PATCH /usuarios/{id}` | A | `{ rol?, activo? }` (al menos uno, si no 422) → perfil `{ id, nombre, correo, rol, activo }`. 400 `REGLA_NEGOCIO` si el Administrador se desactiva o se quita el rol; 404 si no existe | BR-005 | 1 |

### Inventario
| Método y ruta | Rol | Cuerpo → Respuesta | BR | Fase |
| --- | --- | --- | --- | --- |
| `POST /inventario/movimientos` | T (también AJUSTE, Q-05) | `{ tipo_item: MATERIAL\|PRODUCTO, item_id, tipo: ENTRADA\|SALIDA\|AJUSTE, cantidad ≥ 0 (3 decimales), motivo? }` → `201` `{ id, tipo_item, item_id, tipo, cantidad, stock_resultante, motivo, origen, origen_id, creado_por, creado_en }`. En AJUSTE, `cantidad` es el conteo físico y el movimiento guarda la diferencia (Q-32). 409 `STOCK_INSUFICIENTE` (`detalle.disponible`) si la salida supera el disponible (en productos, físico − reservado); 400 `REGLA_NEGOCIO` si la cantidad es 0, si el ajuste no tiene motivo, no cambia el stock o deja el stock bajo lo reservado; 404 si el ítem no existe | BR-009, 010, 012 | 2 |
| `POST /productos/{id}/diseno-renovado` | A | — → `{ id, nombre, es_impreso, lotes_desde_cambio_diseno: 0 }`. El diseño impreso cambió: reinicia `lotes_desde_cambio_diseno` a 0 y marca como leída la alerta `RENOVACION_DISENO` pendiente del producto. 400 si el producto no es impreso; 404 si no existe; 403 al Trabajador | BR-018 | 4 |

### Compras
| Método y ruta | Rol | Cuerpo → Respuesta | BR | Fase |
| --- | --- | --- | --- | --- |
| `POST /compras` | A | `{ proveedor_id, items: [{ material_id, cantidad > 0 (3 dec.), precio_unitario ≥ 0 (4 dec.) }] (1 a 50, sin repetir material), evidencia_path? }` → `201` `{ id, codigo, proveedor_id, fecha, estado: PENDIENTE, total, evidencia_path, creado_por, creado_en, items: [{ id, material_id, cantidad, cantidad_recibida, precio_unitario }] }`. El **total lo calcula el servidor** (Σ cantidad × precio, a céntimos); si el cliente envía `total` se ignora. `evidencia_path` solo como `compras/<uuid>.<jpg\|png\|webp\|pdf>` (Q-38), si no 422. 404 si el proveedor o un material no existe; 400 `REGLA_NEGOCIO` si el proveedor o un material está inactivo o el proveedor no ofrece el material | BR-029 | 3 |
| `GET /compras/pendientes` | T | → `[{ id, codigo, proveedor, fecha, estado: PENDIENTE\|PARCIAL, items: [{ material_id, nombre, unidad, cantidad, cantidad_recibida }] }]`, de la más antigua a la más nueva. **Sin precios ni total**: ningún campo del esquema contiene "precio" ni "total" (test RNF-02) | BR-004 | 3 |
| `POST /compras/{id}/recepciones` | T | `{ items: [{ material_id, cantidad > 0 }] (sin repetir), confirmar_exceso?: false }` → `201` `{ recepcion_id, estado_compra, observacion }`. En una transacción con la compra bloqueada (`FOR UPDATE`): inserta la recepción, suma `cantidad_recibida`, llama a `inventario.service.entrada(origen=COMPRA, origen_id=recepcion_id)` por material y deja la compra en `PARCIAL` o `RECIBIDA` (todos los ítems con recibido ≥ pedido). Si una cantidad supera lo pendiente: sin `confirmar_exceso` → 400 `REGLA_NEGOCIO` con `detalle.excesos` y sin cambios; con `confirmar_exceso: true` se acepta y el texto queda en `recepciones.observacion`. 400 si la compra ya está `RECIBIDA` o si un material no está en la compra; 404 si la compra no existe | BR-007, 008 | 3 |

### Producción
| Método y ruta | Rol | Cuerpo → Respuesta | BR | Fase |
| --- | --- | --- | --- | --- |
| `POST /lotes` | T | `{ producto_id, cantidad_planificada > 0, origen: PEDIDO\|STOCK, pedido_id? }` (PEDIDO exige `pedido_id` y STOCK lo prohíbe: 422) → `201` lote `{ id, numero, producto_id, producto, origen, pedido_id, cantidad_planificada, cantidad_producida, diferencia, causa_diferencia, estado: EN_PROCESO, creado_por, creado_en, terminado_en, materiales: [{ material_id, nombre, unidad, cantidad_esperada, cantidad_real: null }], faltantes: [{ material_id, nombre, unidad, necesario, disponible, faltante }], alerta_renovacion }`. Esperados = receta × cantidad, a milésimas. Los faltantes (frente al stock actual) **no bloquean** la creación. Si el producto es impreso suma 1 a `lotes_desde_cambio_diseno` y, desde 2, crea la alerta `RENOVACION_DISENO` si no hay una sin leer (`alerta_renovacion: true`). 400 si el producto no tiene receta o está inactivo, o si el pedido (origen PEDIDO) no está CONFIRMADO o no incluye el producto; 404 si no existe | BR-014, 018 | 4 |
| `POST /lotes/{id}/consumo` | T | `{ items: [{ material_id, cantidad_real ≥ 0 }] }` con **cada** material del lote una vez → lote. Llama a `inventario.service.salida(origen=CONSUMO, origen_id=lote)` por material con cantidad > 0. Una sola vez por lote (400 si ya se registró o si el lote está terminado). 409 `STOCK_INSUFICIENTE` si un material no alcanza, **sin cambios parciales**; 400 si faltan o sobran materiales; 404 si el lote no existe | BR-015 | 4 |
| `POST /lotes/{id}/produccion` | T | `{ cantidad_producida ≥ 0, causa_diferencia? }` → lote `TERMINADO` con `terminado_en` y `diferencia` (planificado − producido). Exige el consumo registrado y el lote `EN_PROCESO` (400); causa obligatoria si producida < planificada (400). Llama a `inventario.service.entrada(origen=PRODUCCION, origen_id=lote)`. Si el origen es PEDIDO, lo producido se reserva para los ítems pendientes de ese pedido (`pedidos.reservas.reservar_lote`) y, si queda todo reservado, la comanda pasa de REQUIERE_PRODUCCION a EN_ALISTAMIENTO; si el pedido ya no está confirmado, queda como stock libre | BR-016 | 4 |
| `POST /mermas` | T | `{ lote_id?, tipo_item: MATERIAL\|PRODUCTO, item_id, cantidad > 0, causa }` → `201` `{ id, lote_id, tipo_item, item_id, cantidad, causa, stock_resultante, creado_por, creado_en }`. Causa obligatoria y no vacía (422). Descuenta con `inventario.service.salida(origen=MERMA, origen_id=merma, motivo=causa)`: 409 `STOCK_INSUFICIENTE` si no alcanza (en productos, respeta lo reservado); 404 si el ítem o el lote no existe | BR-017 | 4 |
| `GET /produccion/avance?periodo=DIARIA\|SEMANAL\|MENSUAL` | A | → `[{ producto_id, nombre, producido, meta, porcentaje }]` por nombre. Producido = Σ `cantidad_producida` de lotes `TERMINADO` con `terminado_en` en el periodo actual, calculado en America/Lima (día; semana de lunes a domingo; mes del día 1 al último). Meta = la del periodo con `vigente_desde` más reciente ≤ hoy. Porcentaje con un decimal; `meta` y `porcentaje` nulos si el producto produjo sin meta. Productos sin meta ni producción no aparecen. 422 si el periodo no es válido | BR-019 | 4 |

### Pedidos
| Método y ruta | Rol | Cuerpo → Respuesta | BR | Fase |
| --- | --- | --- | --- | --- |
| `POST /pedidos` | T | `{ cliente_id?, tipo_entrega: INMEDIATA\|PROGRAMADA, fecha_entrega?, items: [{ producto_id, cantidad > 0 }] (1 a 50, sin repetir) }` → `201` pedido `{ id, codigo, cliente_id, cliente, origen: MANUAL, estado: BORRADOR, tipo_entrega, fecha_entrega, total, saldo, motivo_cancelacion, creado_por, creado_en, items: [{ id, producto_id, producto, cantidad, precio_unitario, cantidad_reservada, cantidad_entregada }] }`. **Precio desde `productos.precio_venta`; total y saldo los calcula el servidor** (lo que envíe el cliente se ignora). Una entrega INMEDIATA no guarda fecha. 404 si el cliente o un producto no existe; 400 si está inactivo | BR-024, 029 | 5 |
| `PUT /pedidos/{id}` | T | igual que arriba → pedido. Reemplaza cliente, entrega e ítems y recalcula total y saldo. Solo `BORRADOR` (400 `TRANSICION_INVALIDA` si no) | BR-024 | 5 |
| `POST /pedidos/{id}/confirmar` | T | — → `{ pedido, comanda: { id, pedido_id, prioridad, estado, actualizado_en }, faltantes: [{ producto_id, nombre, cantidad }] }`. En una transacción con el pedido bloqueado: exige cliente y, si es PROGRAMADA, fecha (400); por ítem (en orden de producto) `inventario.service.reservar_disponible` y guarda `cantidad_reservada`; comanda `PENDIENTE` si todo quedó reservado o `REQUIERE_PRODUCCION` si falta algo, con su historial. Prioridad: 0 si es INMEDIATA, `aaaammdd` de la fecha si es PROGRAMADA (el tablero desempata por la creación del pedido). Desde otro estado que no sea BORRADOR → 400 `TRANSICION_INVALIDA` | BR-022, 023, 024 | 5 |
| `POST /comandas/{id}/estado` | T | `{ estado: EN_ALISTAMIENTO\|LISTA }` → comanda. Valida con la tabla de BR-024 y deja historial. Por esta vía solo PENDIENTE→EN_ALISTAMIENTO, EN_ALISTAMIENTO→LISTA y REQUIERE_PRODUCCION→EN_ALISTAMIENTO; esta última reintenta reservar lo pendiente y responde 400 `REGLA_NEGOCIO` (con `detalle.faltantes`) si aún falta stock. ENTREGADA y CANCELADA llegan solo con la entrega y la cancelación (400 `TRANSICION_INVALIDA`). 404 si no existe | BR-024 | 5 |
| `POST /pedidos/{id}/entrega` | T | `{ items?: [{ producto_id, cantidad }] }` (vacío = todo lo pendiente) → `{ pedido, venta: { id, fecha, total, items: [{ producto_id, cantidad, precio_unitario }] } }`. Solo con la comanda `LISTA` (400). Por producto, `inventario.service.despachar_reservado(origen=ENTREGA, origen_id=pedido)` (baja físico y reservado) y suma `cantidad_entregada`. Una venta por pedido: se crea en la primera entrega (fecha de Lima) y se amplía en las siguientes. Si queda todo entregado, pedido `ENTREGADO` y comanda `ENTREGADA`; si no, siguen `CONFIRMADO` y `LISTA`. 400 si una cantidad supera lo pendiente o el producto no está en el pedido | BR-025 | 5 |
| `POST /pedidos/{id}/pagos` | T | `{ monto > 0 (2 dec.), medio: EFECTIVO\|YAPE\|PLIN\|TRANSFERENCIA }` → `201` `{ pago: { id, comprobante_numero, monto, medio, creado_en }, saldo, comprobante }`. Solo pedidos `CONFIRMADO` o `ENTREGADO`; 400 si el monto supera el saldo (el saldo se descuenta en un UPDATE condicionado). Comprobante: `{ numero (CMP-000123), fecha, pedido, cliente, telefono, items: [{ producto, cantidad, precio_unitario, subtotal }], total, pagos, saldo, leyenda: "Comprobante interno. No reemplaza la boleta ni la factura electrónica." }` | BR-026 | 5 |
| `GET /pedidos/{id}/comprobantes/{pago_id}` | T | → comprobante de ese pago para reimprimir: los pagos hasta ese y el saldo que quedó entonces. 404 si el pago no es del pedido | BR-026 | 5 |
| `POST /pedidos/{id}/cancelar` | T | `{ motivo }` (no vacío, 422) → pedido `CANCELADO` con `motivo_cancelacion`. Desde BORRADOR o CONFIRMADO; libera lo retenido (reservado − entregado) con `inventario.service.liberar` y la comanda pasa a `CANCELADA`. Desde ENTREGADO o CANCELADO → 400 `TRANSICION_INVALIDA`; 400 si ya tiene entregas parciales (corresponde devolución) | BR-027 | 5 |
| `POST /pedidos/{id}/devoluciones` | T | `{ motivo, items: [{ producto_id, cantidad, destino: REINGRESO\|MERMA }] }` → `201` `{ id, pedido_id, motivo, creado_en, items }`. Solo pedidos `ENTREGADO` (400); cantidad ≤ entregado − ya devuelto (400). REINGRESO: `inventario.service.entrada(origen=DEVOLUCION)`. MERMA: solo registra la merma con `produccion.mermas.registrar_sin_salida` (el producto ya salió en la entrega). La venta no se modifica | BR-028 | 5 |

### WhatsApp
| Método y ruta | Rol | Cuerpo → Respuesta | BR | Fase |
| --- | --- | --- | --- | --- |
| `GET /webhook/whatsapp` | Meta (sin JWT) | `hub.mode=subscribe`, `hub.verify_token`, `hub.challenge` → `200` con el challenge en texto plano; token distinto, modo distinto o `WHATSAPP_VERIFY_TOKEN` vacío → `403` | — | 6 |
| `POST /webhook/whatsapp` | Meta (sin JWT; firma `X-Hub-Signature-256` = `sha256=` + HMAC-SHA256 del cuerpo crudo con `WHATSAPP_APP_SECRET`) | notificación de Meta → `200` `{ ok: true }` inmediato y procesa `entry[].changes[].value.messages[]` en segundo plano (`BackgroundTasks`). Firma ausente o inválida → `401` y nada se guarda; secreto vacío → `503` (Q-73). Un error al procesar solo se registra en el log; JSON ilegible con firma válida → `200` | BR-021 | 6 |

### Reportes y planificación
| Método y ruta | Rol | Cuerpo → Respuesta | BR | Fase |
| --- | --- | --- | --- | --- |
| `POST /ventas/importar` | A | multipart `archivo` (.xlsx o .csv, ≤ 5 MB, ≤ 20 000 filas; columnas `fecha, codigo_producto, cantidad, precio_unitario, cliente?`) → `{ importadas, total, desde, hasta }`. Una fila inválida → `422 IMPORTACION_INVALIDA` con `detalle: { total_invalidas, filas_invalidas: [{ fila, motivo }] }` (a lo sumo 200) y no inserta nada; archivo ilegible → la misma forma con `fila: 1` | BR-030 | 7 |
| `GET /ventas/importar/plantilla` | A | → `.xlsx` con los encabezados y dos filas de ejemplo | BR-030 | 7 |
| `GET /reportes/{tipo}?desde&hasta&comparar_desde&comparar_hasta` | A | `tipo` = inventario \| produccion \| ventas \| mermas (otro → `404`). Fechas `aaaa-mm-dd` de Lima, ambas incluidas; por defecto, el mes en curso hasta hoy, comparado con el periodo anterior de igual duración. → `{ tipo, titulo, periodo: { desde, hasta }, comparado_con, resumen: { titulo, formato, actual, anterior, variacion }, series: [{ etiqueta, actual, anterior }], columnas: [{ clave, titulo, formato }], filas: [{…}] }`. La serie alinea los periodos por posición: por día, o por mes si alguno pasa de 62 días. `variacion` es nula si el anterior es 0. Fechas al revés → `400` | — | 7 |
| `GET /reportes/{tipo}/exportar?formato=pdf\|xlsx&…` | A | mismos filtros → archivo adjunto `reporte-<tipo>-<desde>-a-<hasta>.<ext>` con logo y colores de la marca | — | 7 |
| `GET /demanda/{producto_id}?meses=12` | A | `meses` de 3 a 36 → `{ producto_id, producto, historico: [{ mes, venta }], estimado: [{ mes, venta }], meta }`. `historico`: unidades de los `meses` meses completos (sin el mes en curso); `estimado`: promedio de los 3 meses previos para cada mes del histórico que ya tiene 3 meses desde la primera venta, y siempre para el mes en curso (el último); `meta`: meta MENSUAL vigente o `null`. Producto inexistente → `404` | BR-031 | 7 |
| `GET /dashboard` | T | Administrador → `{ rol: "ADMINISTRADOR", indicadores: [{ id, titulo, valor, formato, variacion, sube_es_bueno, serie }], ingresos_mensuales: [{ mes, total }] (12), produccion_vs_meta: [AvanceOut], pedidos_recientes (5), alertas (5 no leídas) }`. Trabajador → `{ rol: "TRABAJADOR", tareas: [{ id, titulo, cantidad }], entregas_hoy: [{ pedido_id, codigo, cliente, tipo_entrega, fecha_entrega, estado_comanda }] }`, sin montos (BR-004) | — | 7 |

Las cantidades de las respuestas son números JSON (como en PostgREST), no texto.

### Service de inventario (uso interno de otras features)
`app/features/inventario/service.py` (las de reservas viven en `reservas.py` y `service` las reexporta); todas reciben la conexión de la transacción del llamador y nunca leen antes de escribir:
| Función | Efecto | BR |
| --- | --- | --- |
| `entrada(conn, tipo_item, item_id, cantidad, origen, origen_id, usuario_id, motivo=None)` | suma stock + movimiento ENTRADA | 010 |
| `salida(...)` (misma firma) | resta si `stock_actual − reservado ≥ n`, si no `StockInsuficiente`; movimiento SALIDA; alerta de mínimo | 009, 010, 012 |
| `ajuste(conn, tipo_item, item_id, cantidad_nueva, motivo, usuario_id)` | fija el stock al conteo; motivo obligatorio; no baja de lo reservado | 009, 010, 012 |
| `reservar(conn, producto_id, cantidad) -> Decimal` | todo o nada sobre el disponible, si no `StockInsuficiente`; sin movimiento | 009, 011 |
| `liberar(conn, producto_id, cantidad)` | resta de lo reservado, nunca más de lo reservado; sin movimiento | 009 |
| `reservar_disponible(conn, producto_id, cantidad) -> Decimal` | reserva lo disponible hasta `cantidad` (puede ser 0) en un UPDATE con la fila bloqueada; devuelve lo reservado; sin movimiento | 022 |
| `despachar_reservado(conn, producto_id, cantidad, origen, origen_id, usuario_id, motivo=None)` | baja `stock_actual` y `stock_reservado` en el mismo UPDATE (si hay tanto reservado, si no `StockInsuficiente`) y registra la SALIDA | 025 |

`app/features/inventario/catalogo.py` (sin cambios de stock):
| Función | Efecto | BR |
| --- | --- | --- |
| `obtener_producto(conn, producto_id) -> Producto` | datos del producto (404 si no existe) | — |
| `materiales_de_receta(conn, producto_id, cantidad) -> [MaterialRequerido]` | receta × cantidad a milésimas, con el stock actual y el faltante de cada material | 014 |
| `contar_lote_impreso(conn, producto_id) -> bool` | suma un lote al diseño vigente (solo impresos); desde 2 crea la alerta `RENOVACION_DISENO` sin duplicar | 018 |
| `renovar_diseno(producto_id) -> Producto` | contador a 0 y alerta de diseño pendiente leída (transacción propia) | 018 |

## Tiempo de respuesta
Percentil 95 menor a 3 s con 10 usuarios concurrentes en confirmar pedido, consultar stock y registrar entrega (RNF-05). El webhook responde en menos de 1 s (RNF-06).
