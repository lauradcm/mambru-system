# 07 · Convenciones

## Idioma y nombres
- Dominio en español, sin tildes en identificadores: `pedido`, `stockDisponible`, `registrar_recepcion`.
- Palabras técnicas estándar en inglés: `service`, `repository`, `router`, `hook`, `store`, `schema`.
- Textos de interfaz en español del Perú, con tildes. Moneda `S/ 1,250.00` (helper `formatSoles`), fechas `dd/mm/aaaa` (helper `formatFecha`).

| Elemento | Convención | Ejemplo |
| --- | --- | --- |
| Componente React | PascalCase, un componente por archivo | `ComandaCard.tsx` |
| Hook | `use` + acción o recurso | `useConfirmarPedido.ts` |
| Service frontend | `<recurso>.service.ts`, funciones verbo + sustantivo | `confirmarPedido()` |
| Store Zustand | `use<Dominio>Store` | `useAuthStore` |
| Clave de query | factoría en `query-keys.ts` | `qk.pedidos.detalle(id)` |
| Archivo Python | `snake_case.py` | `service.py` |
| Función Python | verbo_sustantivo | `confirmar_pedido()` |
| Schema Pydantic | Sustantivo + `In` / `Out` | `PedidoIn`, `PedidoOut` |
| Tabla | plural `snake_case` | `pedido_items` |
| Migración | `NNNN_descripcion.sql` | `0005_pedidos.sql` |
| Estados (enum) | MAYÚSCULAS, idénticos en DB, API y UI | `REQUIERE_PRODUCCION` |

## Estados de la interfaz
Toda vista con datos resuelve cuatro estados: **cargando** (`Skeleton`), **vacío** (`EmptyState` con acción), **error** (mensaje + reintentar) y **con datos**. Las mutaciones muestran el botón en carga, deshabilitan el envío doble y confirman con `Toast`.

## Errores
- Backend: los services lanzan `ReglaNegocio`, `StockInsuficiente`, `TransicionInvalida`, `NoEncontrado`, `SinPermiso` (de `core/errors.py`). Nunca `HTTPException` dentro de un service.
- Frontend: `shared/lib/api.ts` convierte la respuesta de error en `ApiError { codigo, mensaje, detalle }`. Los hooks muestran `mensaje` en un toast; los formularios mapean `detalle` a los campos.
- Errores de Supabase: se traducen en el service de la feature a mensajes en español; nunca se muestra el texto en inglés de Supabase.

## Validación
Esquemas Zod en `features/<x>/types/` para formularios; Pydantic en `schemas.py` para la API. El servidor siempre valida; el cliente valida para dar feedback rápido.

## Tests
- Backend: cada BR implementada tiene al menos un test del caso feliz y uno del caso que la viola. Los tests corren contra la base de Supabase local, dentro de una transacción que se revierte.
- Frontend: tests de hooks y componentes con lógica (no de componentes puramente visuales). E2E con Playwright en la fase 8 para los flujos críticos.

## Git
- Ramas: `main` (siempre desplegable), `fase-N-<nombre>` por fase.
- Commits convencionales en español: `feat(pedidos): confirmar pedido con reserva atómica`, `fix(auth): …`, `docs: …`, `test: …`, `chore: …`.
- Un commit por tarea del checklist de la fase. `npm run check` debe pasar antes de cada commit.
- Al cerrar una fase: PR de `fase-N` a `main` con la lista de criterios de aceptación verificados.
