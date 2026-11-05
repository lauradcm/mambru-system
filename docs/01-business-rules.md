# 01 · Reglas de negocio

Cada regla tiene un único lugar de implementación (columna **Dónde**). Si una regla parece necesitar dos lugares, es una señal de diseño incorrecto: pregunta antes de duplicarla.

- **DB** = restricción, trigger o RLS en Postgres (invariantes que nunca deben romperse).
- **API** = `service.py` de FastAPI.
- **UI** = solo presentación (validaciones de formulario que repiten la del servidor para dar feedback rápido no cuentan como duplicación).

## Seguridad y usuarios
| ID | Regla | Origen | Dónde |
| --- | --- | --- | --- |
| BR-001 | Solo existen dos roles: `ADMINISTRADOR` y `TRABAJADOR`. | RF-03 | DB (enum) |
| BR-002 | Todo registro crea un perfil `TRABAJADOR`. Queda activo solo si `app_config.registro_auto_activo` es verdadero; si no, espera que el Administrador lo active. El rol nunca lo elige quien se registra. | RF-03, ASUNCIÓN | DB (trigger en `auth.users`) |
| BR-003 | Si el inicio de sesión falla se muestra siempre "Correo o contraseña incorrectos", sin indicar cuál falló. Un usuario inactivo no puede operar: ve "Tu cuenta está pendiente de aprobación". | CUS-01 | UI (mensaje) + DB (RLS exige perfil activo) |
| BR-004 | El Trabajador no accede a precios de compra, cotizaciones, reportes ni gestión de usuarios. | RNF-02 | DB (RLS) + API (`require_role`) |
| BR-005 | Solo el Administrador cambia el rol o el estado de un usuario. | RF-03 | API |
| BR-029 | Todo registro guarda quién lo creó y cuándo; el servidor lo completa, nunca el cliente. | RNF-14 | DB (default `auth.uid()`, `now()`) / API |

## Compras
| ID | Regla | Origen | Dónde |
| --- | --- | --- | --- |
| BR-006 | El precio unitario de una cotización es el precio por millar ÷ 1000. | RN-01, RF-05 | DB (columna generada) |
| BR-007 | Una compra pasa de `PENDIENTE` a `PARCIAL` o `RECIBIDA` según lo recibido frente a lo pedido. | RF-07, RF-08 | API |
| BR-008 | Cada recepción genera una entrada de inventario por material recibido. | RF-08 | API |

## Inventario
| ID | Regla | Origen | Dónde |
| --- | --- | --- | --- |
| BR-009 | El stock nunca es negativo y lo reservado nunca supera el stock físico. | RN-02, RNF-07 | DB (CHECK) + API (actualización atómica) |
| BR-010 | Los movimientos de inventario no se editan ni se borran; las correcciones son movimientos `AJUSTE` con motivo obligatorio. | RNF-09, RF-11 | DB (sin UPDATE/DELETE, CHECK de motivo) |
| BR-011 | Stock disponible de un producto = stock físico − stock reservado. | RN-03 | DB (vista `v_stock_productos`) |
| BR-012 | Se genera una alerta cuando el stock de un material baja de su mínimo. | RF-12 | API (al registrar el movimiento) |
| BR-013 | Solo el servidor modifica columnas de stock; el cliente no puede escribirlas. | RNF-07 | DB (privilegios por columna) |

## Producción
| ID | Regla | Origen | Dónde |
| --- | --- | --- | --- |
| BR-014 | Cada lote recibe un número correlativo y sus materiales esperados = receta × cantidad planificada. | RF-14 | API (+ secuencia en DB) |
| BR-015 | Registrar el consumo descuenta los materiales usados. | RF-15 | API |
| BR-016 | Registrar la producción suma lo elaborado al stock de terminados, guarda la diferencia con lo planificado y, si el lote es de origen `PEDIDO`, lo reserva para esa comanda. | RF-16 | API |
| BR-017 | Una merma descuenta stock y exige causa. | RF-17 | API |
| BR-018 | Al registrar el segundo lote de impresión desde el último cambio de diseño se genera la alerta "Renovar diseño". | RN-05, RF-18 | API |
| BR-019 | Avance = producido en el periodo ÷ meta vigente del producto para ese periodo. | RF-19 | API |

## Pedidos y ventas
| ID | Regla | Origen | Dónde |
| --- | --- | --- | --- |
| BR-020 | Solo el Administrador clasifica a un cliente como mayorista o minorista. | RN-06, RF-20 | DB (trigger) |
| BR-021 | El webhook de WhatsApp solo procesa mensajes con firma válida, nunca procesa dos veces el mismo identificador de mensaje y, si el número no es de un cliente, crea el borrador sin cliente. Los mensajes de un mismo número se agregan (`[HH:MM] texto`, hora de Lima) al borrador de WhatsApp de ese número creado hace menos de 2 horas; si no hay, se crea otro. Los mensajes que no son texto se guardan como `[audio]`, `[imagen]`, `[video]`, `[documento]`, `[sticker]`, `[ubicación]`, `[contacto]` o `[mensaje no compatible]` (más el pie de foto si lo trae), sin descargar archivos. Las notificaciones que no son mensajes (estados de entrega, lecturas) se ignoran. | RF-22, RNF-04, RNF-08 | API (+ índice único en DB) |
| BR-022 | Confirmar un pedido reserva el stock de forma atómica. Si falta stock, reserva lo disponible y la comanda queda en `REQUIERE_PRODUCCION`. | RF-24, RNF-07 | API |
| BR-023 | La prioridad de una comanda la da su fecha de entrega; las entregas inmediatas van primero. | RN-04 | API |
| BR-024 | Solo se permiten las transiciones de estado de la tabla de abajo. | Tabla 25 de la tesis | API |
| BR-025 | Una entrega convierte la reserva en salida de terminados, crea la venta y marca el pedido como entregado, todo en una transacción. Una entrega parcial deja el pedido `CONFIRMADO` y la comanda `LISTA`; la venta (una por pedido) se crea en la primera entrega y se amplía en las siguientes. | RF-26 | API |
| BR-026 | Saldo = total − pagos y nunca es negativo. Cada pago emite un comprobante interno correlativo que indica que no reemplaza la boleta o factura SUNAT. | RF-27, RN-07 | API |
| BR-027 | Cancelar exige motivo y libera lo reservado. Un pedido entregado no se cancela; solo admite devolución. | RF-28, RN-08 | API |
| BR-028 | Una devolución reingresa el producto al stock o lo registra como merma. Con destino merma no hay otra salida (el producto ya salió en la entrega); la venta no se modifica. | RF-29 | API |

### Transiciones permitidas (BR-024)
| Entidad | De | A | Caso de uso |
| --- | --- | --- | --- |
| Pedido | — | BORRADOR | CUS-22 / CUS-23 |
| Pedido | BORRADOR | CONFIRMADO | CUS-23 |
| Pedido | CONFIRMADO | ENTREGADO | CUS-26 |
| Pedido | BORRADOR, CONFIRMADO | CANCELADO | CUS-28 |
| Comanda | — | PENDIENTE, REQUIERE_PRODUCCION | CUS-24 |
| Comanda | REQUIERE_PRODUCCION | EN_ALISTAMIENTO | CUS-16 |
| Comanda | PENDIENTE | EN_ALISTAMIENTO | CUS-25 |
| Comanda | EN_ALISTAMIENTO | LISTA | CUS-25 |
| Comanda | LISTA | ENTREGADA | CUS-26 |
| Comanda | PENDIENTE, REQUIERE_PRODUCCION, EN_ALISTAMIENTO, LISTA | CANCELADA (solo al cancelar el pedido; no aparece en el tablero) | CUS-28 |

## Reportes y planificación
| ID | Regla | Origen | Dónde |
| --- | --- | --- | --- |
| BR-030 | La importación del histórico valida cada fila y rechaza el archivo completo si hay errores, devolviendo la lista de filas inválidas. Las ventas importadas se marcan con fuente `HISTORICO`. | RF-30 | API |
| BR-031 | La demanda estimada de un producto para el mes siguiente es el promedio móvil de los 3 meses anteriores. | RF-33 | API |
