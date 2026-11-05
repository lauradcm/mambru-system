# Preguntas abiertas y asunciones

Formato: **ASUNCIÓN** = se avanza con esto hasta que alguien confirme lo contrario. Al resolver una, se mueve a "Resueltas" con la fecha.

## Abiertas
| # | Tema | Asunción actual | A quién preguntar | Impacto si cambia |
| --- | --- | --- | --- | --- |
| Q-01 | La tesis documenta MongoDB (2.3.5, 4.5, cap. 5); el proyecto usa Supabase (Postgres). | ASUNCIÓN: Supabase. Actualizar esas secciones de la tesis antes de la sustentación. | Asesor | Alto: modelo de datos y vista de despliegue |
| Q-02 | Registro público no figura entre los 33 RF (RF-03 dice que el Administrador crea usuarios). | ASUNCIÓN: registro abierto que crea un Trabajador inactivo hasta aprobación (BR-002). Agregar RF-34 "Solicitar cuenta" a la tesis. | Asesor | Bajo |
| Q-03 | `registro_auto_activo` en desarrollo. | ASUNCIÓN: `true` en el seed local, `false` en producción. | — | Ninguno |
| Q-04 | Confirmación de correo de Supabase Auth. | ASUNCIÓN: desactivada; la aprobación del Administrador cumple ese rol. | MIKLAM | Bajo |
| Q-05 | ¿Quién puede registrar ajustes por conteo físico (RF-11)? | ASUNCIÓN: Trabajador, con motivo obligatorio y visible en reportes. | MIKLAM | Bajo: cambiar `require_role` |
| Q-06 | Tipografía exacta del Figma. | ASUNCIÓN: Outfit. | Diseñadora | Bajo: un token |
| Q-07 | Contraste del texto blanco sobre `#FBA84C` (1,9:1, no cumple WCAG AA). | ASUNCIÓN: se mantiene en el botón del login y el ítem activo (texto ≥ 18 px, 600). Alternativa: texto `#1A1A1A` (9:1). | Diseñadora | Bajo: un token |
| Q-08 | El pie del login dice "Creado por Backup Studio". | ASUNCIÓN: se mantiene como en el Figma. | MIKLAM | Ninguno |
| Q-09 | Respaldos (RNF-13): el plan gratuito de Supabase no incluye copias descargables. | ASUNCIÓN: `pg_dump` diario desde el VPS hacia almacenamiento externo, con 7 días de retención (fase 8). | Asesor | Medio |
| Q-10 | Pausa por inactividad de proyectos gratuitos de Supabase. | ASUNCIÓN: aceptable para la demo; en producción evaluar plan Pro. | MIKLAM | Costo (Tabla 2 de la tesis) |
| Q-11 | Medios de pago. | ASUNCIÓN: Efectivo, Yape, Plin, Transferencia. | MIKLAM | Bajo: un enum |
| Q-12 | Método de estimación de demanda (RF-33). | ASUNCIÓN: promedio móvil de 3 meses. | Asesor | Bajo |
| Q-13 | ¿El Trabajador puede crear clientes? | Sí (RF-20); solo no puede cambiar su clasificación. | — | — |
| Q-14 | Región del proyecto Supabase. | El proyecto de desarrollo está en us-west-2 (Oregón), no en sa-east-1. Para producción, crear el proyecto en São Paulo (`sa-east-1`), más cerca de Lima. | MIKLAM | Latencia (RNF-05) |
| Q-15 | Carga de la fuente Outfit. | ASUNCIÓN: `<link>` de Google Fonts en `index.html` (sin `@fontsource`, para no sumar librerías). Requiere internet. | — | Bajo |
| Q-16 | `cn.ts` sin `clsx` ni `tailwind-merge` (no están en el stack). | ASUNCIÓN: helper propio que une clases; las variantes no se pisan entre sí. | — | Bajo |
| Q-20 | `06-folder-structure.md` nombra la raíz `mambru-erp/`; el repositorio es `mambru-system`. | ASUNCIÓN: solo es el nombre; la estructura interna se respeta. | — | Ninguno |
| Q-23 | Criterio 4 de la fase 1 pide ver el correo en Mailpit, que no existe en la nube. El SMTP integrado de Supabase solo envía a miembros del equipo del proyecto (y pocos correos por hora). | ASUNCIÓN: en desarrollo se verifica con `auth/v1/admin/generate_link`; antes de producción, configurar un SMTP propio (Resend, SES…) en Authentication → SMTP. | MIKLAM | Medio: sin SMTP propio nadie fuera del equipo recibe el correo |
| Q-24 | `supabase db push --include-seed` solo siembra un archivo una vez. | ASUNCIÓN: `npm run db:push` aplica migraciones y luego siempre `seed.sql` (idempotente) con `psql` en Docker; `npm run db:seed` lo repite solo. | — | Ninguno |
| Q-25 | Datos de prueba de la fase 1. | ASUNCIÓN: además del Administrador y el Trabajador, el seed crea `pendiente@mambru.test` (inactivo) para la pestaña "Pendientes de aprobación". | — | Ninguno |
| Q-26 | Clientes: el Trabajador puede crearlos (Q-13, RF-20), pero el menú del diseño solo lo muestra al Administrador. | ASUNCIÓN: la ruta `/clientes` admite a ambos roles; el ítem del menú solo aparece al Administrador. Revisar en la fase 5. | MIKLAM | Bajo: `shared/config/navigation.ts` |
| Q-27 | Pie del login: "Términos y Servicios" y "Política de Privacidad" no tienen contenido, y el amarillo `mosaic-yellow` sobre blanco tiene contraste 1,4:1. | ASUNCIÓN: enlaces a `#terminos`/`#privacidad` hasta tener los textos; color fiel al Figma, como en Q-07. | Diseñadora / MIKLAM | Bajo |
| Q-28 | La contraseña de la base y la clave secreta de Supabase se compartieron por chat durante el desarrollo. | ASUNCIÓN: se rotan (Database → Reset password; API Keys → nueva secret key) antes de producción o al cerrar el desarrollo. Nunca están en Git. | Laura | Alto si no se rotan |
| Q-29 | Tamaños de texto del diseño (15, 13, 28, 40 px) no son tokens. | Propuesta: agregar `--text-body`, `--text-label`, `--text-page-title` y `--text-auth-title` a `tokens.css`; hoy se usan clases como `text-[15px]`. Pendiente de aprobación (no se tocó `tokens.css`). | Laura | Bajo |
| Q-30 | Contraste de `primary` en gráficos (1,89:1 sobre blanco, validado con la skill dataviz). | ASUNCIÓN: la tendencia de `StatCard` se dibuja en `muted` y solo el punto actual en `primary`; el valor y la variación siempre van en texto. | Diseñadora | Bajo |
| Q-31 | `origen_movimiento` no tiene un valor para movimientos manuales (entrada o salida sin compra, lote ni pedido). | ASUNCIÓN: los movimientos de `POST /inventario/movimientos` usan `origen = 'AJUSTE'`; se distinguen por `tipo` y `motivo` (opcional en entrada y salida). Alternativa: agregar `MANUAL` al enum. | Asesor | Bajo: un valor de enum |
| Q-32 | `movimientos_inventario.cantidad` exige `> 0`, pero un ajuste fija un stock nuevo. | ASUNCIÓN: en un AJUSTE el cliente envía el conteo físico; el movimiento guarda la diferencia absoluta y `stock_resultante` (la dirección se deduce comparando con el anterior). Un ajuste que no cambia el stock se rechaza (400). | — | Bajo |
| Q-33 | BR-022 pide reservar "lo disponible" si falta stock; la fase 2 pide `reservar` todo o nada (409). | ASUNCIÓN: `reservar` es todo o nada. En la fase 5 se agrega una variante que reserve `least(n, disponible)` en el mismo UPDATE atómico. | — | Bajo |
| Q-34 | Una salida manual de un producto ¿puede usar lo reservado para pedidos? | ASUNCIÓN: no; salida y ajuste de productos respetan lo reservado (disponible = físico − reservado, BR-011). La entrega de la fase 5 primero libera y luego da salida en la misma transacción. | MIKLAM | Bajo |
| Q-35 | El prompt de la fase 2 pide `npm run db:reset`, que no existe y está prohibido contra la nube (R-04). | ASUNCIÓN: se usa `npm run db:push` (migraciones + seed idempotente), como en la fase 1. | — | Ninguno |
| Q-36 | La RLS de `perfiles` solo deja al Trabajador ver su propio perfil, así que no ve quién registró los movimientos de otros. | ASUNCIÓN: la línea de tiempo y el historial muestran "Otro usuario" en ese caso. Alternativa (cambio de modelo, requiere aprobación): una vista `v_perfiles_publicos (id, nombre)` para `es_activo()`. | Laura | Bajo |
| Q-37 | `DataTable` en celular: con muchas columnas, la acción quedaba fuera de vista. | ASUNCIÓN: prop opcional `tarjeta` que dibuja una lista bajo 768 px; Usuarios sigue igual. | — | Ninguno |
| Q-38 | La ruta de la evidencia de una compra es `compras/{id}.<ext>`, pero el navegador no puede escribir en `compras` (solo `POST /compras`) y la compra aún no existe al subir. | ASUNCIÓN: el service del frontend genera un uuid, sube a `compras/{uuid}.<ext>` y envía `evidencia_path` en `POST /compras`; la API solo acepta rutas `compras/<uuid>.<ext>`. Si la compra falla, el archivo queda huérfano (se limpia a mano). Las de cotizaciones sí usan el id: se inserta, se sube y se actualiza `evidencia_path`. | — | Bajo |
| Q-39 | `compra_items` no impedía repetir un material en la misma compra, y la recepción identifica el ítem por material. | ASUNCIÓN: `unique (compra_id, material_id)` y CHECK de 11 dígitos en `proveedores.ruc` (agregados a `03-data-model.md`). | — | Ninguno |
| Q-40 | `05-design-system.md` da color a Parcial (warning) y Recibida (success), pero no a una compra Pendiente. | ASUNCIÓN: Pendiente = `info` (como "Confirmado": pedida y en espera), así los tres estados se distinguen. | Diseñadora | Bajo: `features/compras/lib/estado.ts` |
| Q-41 | El prompt de la fase 3 pide "2 cotizaciones por material"; con una por proveedor, el gráfico "Historial de precio" solo mostraba puntos sueltos. | ASUNCIÓN: el seed tiene 2 cotizaciones por par proveedor–material (32 en total; cada material lo ofrecen 2 proveedores). | — | Ninguno |
| Q-42 | El gráfico de historial por proveedor necesita colores de serie, y los tokens de estado no se reutilizan como series (skill dataviz). | ASUNCIÓN: tokens `chart-1..4` en `tokens.css` (paleta validada para daltonismo); como máximo 4 proveedores por gráfico, los más baratos hoy, y la lista con precios al lado como tabla. | Diseñadora | Bajo: 4 tokens |
| Q-43 | ¿El servidor debe rechazar una compra con un material que el proveedor no ofrece? La interfaz ya los filtra. | ASUNCIÓN: sí, `POST /compras` responde 400; para comprar un material nuevo, primero se agrega al proveedor. | MIKLAM | Bajo |
| Q-44 | `05-design-system.md` da color a "En proceso" (info) pero no a un lote terminado. | ASUNCIÓN: Terminado = `success` (como Recibida y Entregado). | Diseñadora | Bajo: `features/produccion/lib/etiquetas.ts` |
| Q-45 | Un lote de origen PEDIDO exige `pedido_id`, pero los pedidos llegan en la fase 5. | ASUNCIÓN: la API ya valida PEDIDO/STOCK (422) y `lotes.pedido_id` existe sin FK; en "Nuevo lote" la opción "Para un pedido" está deshabilitada hasta la fase 5. | — | Ninguno |
| Q-46 | El criterio 3 pide "guardar la diferencia", pero `lotes` no tenía esa columna. | ASUNCIÓN: `lotes.diferencia` generada (planificado − producido), más CHECK de origen/pedido, de lote terminado y de un solo ítem por merma (agregados a `03-data-model.md`). | — | Ninguno |
| Q-47 | BR-018 dice "al registrar el segundo lote"; ¿y el tercero si nadie renovó? | ASUNCIÓN: desde el segundo lote, cada lote nuevo intenta crear la alerta, pero nunca hay dos sin leer del mismo producto; "Diseño renovado" (solo impresos) pone el contador en 0 y marca la alerta como leída. | MIKLAM | Bajo |
| Q-48 | Detalles de consumo y producción no definidos. | ASUNCIÓN: el consumo debe traer cada material del lote una vez (cantidad 0 permitida, sin movimiento); producir 0 se permite con causa (sin entrada); producir más de lo planificado no pide causa (diferencia negativa). | MIKLAM | Bajo |
| Q-49 | La tarjeta "Merma del mes" sumaría materiales y productos de unidades distintas. | ASUNCIÓN: muestra cuántos registros de merma hubo en el mes (hora de Lima). | MIKLAM | Bajo |
| Q-50 | Receta × cantidad puede tener más de 3 decimales (`numeric(12,3)`). | ASUNCIÓN: los esperados se redondean a milésimas (mínimo 0.001), en la API y en la vista previa. | — | Ninguno |
| Q-51 | Producción necesita recetas, datos del producto y el contador de diseño, que son de inventario. | ASUNCIÓN: módulo público `inventario/catalogo.py` (sin cambios de stock) documentado en `04-api-contracts.md`; producción nunca importa el repository de inventario. | — | Ninguno |
| Q-52 | `GET /produccion/avance` y productos sin meta. | ASUNCIÓN: aparecen si produjeron en el periodo, con `meta` y `porcentaje` nulos ("Sin meta"); sin meta ni producción no aparecen. | — | Ninguno |

## Resueltas
| # | Decisión | Fecha |
| --- | --- | --- |
| R-01 | Base de datos y plataforma: Supabase reemplaza MongoDB. | 2026-11-04 |
| R-02 | Frontend: React + Vite + TypeScript (no Next.js). | 2026-11-04 |
| R-03 | Backend propio con FastAPI para la lógica de negocio, junto con Supabase. | 2026-11-04 |
| R-04 | Desarrollo contra un proyecto Supabase en la nube, no Supabase local (Docker). Los scripts `db:push`/`db:types` usan `DATABASE_URL` de `backend/.env` (`--db-url`), sin `supabase link`. | 2026-11-05 |
| R-05 | Q-17: `Toaster` en `providers.tsx` con `shared/ui/Toaster` y `shared/hooks/useToast`. | 2026-11-05 |
| R-06 | Q-18: `0002_perfiles.sql` revoca `version_db()` a `anon`; la prueba de humo de la fase 0 se eliminó. | 2026-11-05 |
| R-07 | Q-22: los tests de backend con base usan la de `DATABASE_URL` en una transacción revertida y se saltan sin ella (CI). Los de JWT usan una clave EC local. | 2026-11-05 |
| R-08 | Q-21: la feature temporal `features/sistema/` de la prueba de humo se eliminó en la fase 1. | 2026-11-05 |
| R-09 | Q-19: el servidor de Vite reenvía `/api` a FastAPI (`VITE_API_URL=/api/v1`), así la app funciona en localhost y en la URL `*.app.github.dev` de Codespaces sin CORS. | 2026-11-05 |
