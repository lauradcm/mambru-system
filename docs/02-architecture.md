# 02 · Arquitectura

## Vista general
```mermaid
flowchart LR
  subgraph Navegador["Navegador (PC, tableta, celular)"]
    SPA["SPA React<br/>features + shared"]
  end
  subgraph Supabase
    AUTH["Auth<br/>correo y contraseña"]
    REST["PostgREST<br/>lecturas y CRUD simple con RLS"]
    RT["Realtime<br/>tablero de comandas"]
    ST["Storage<br/>evidencias"]
    PG[("Postgres<br/>esquema, RLS, CHECK, triggers")]
  end
  subgraph API["FastAPI (backend propio)"]
    R["routers"] --> S["services<br/>reglas de negocio"] --> REPO["repositories<br/>SQL"]
  end
  META["WhatsApp Cloud API (Meta)"]

  SPA -- "login, sesión" --> AUTH
  SPA -- "leer / CRUD de catálogos" --> REST
  SPA -- "suscripción" --> RT
  SPA -- "subir imagen" --> ST
  SPA -- "operaciones de negocio<br/>Bearer JWT de Supabase" --> R
  META -- "webhook firmado" --> R
  REST --> PG
  RT --> PG
  REPO -- "transacciones" --> PG
  R -. "verifica JWT por JWKS" .-> AUTH
```

## Qué hace cada pieza
La regla para decidir: **si la operación cambia stock, toca varias tablas o habla con un sistema externo, va a FastAPI. Si es leer o editar un registro aislado, va directo a Supabase con RLS.**

| Responsabilidad | Supabase directo | FastAPI |
| --- | --- | --- |
| Registro, login, logout, recuperar contraseña | Auth | — |
| Perfil del usuario y rol | Lectura (RLS) | Cambiar rol o activar (BR-005) |
| Catálogos: proveedores, materiales, productos, recetas, clientes, metas | CRUD con RLS (sin columnas de stock) | — |
| Cotizaciones | CRUD con RLS; precio unitario es columna generada | — |
| Compras y recepciones | Lectura (solo Administrador) | Crear compra, registrar recepción (BR-007, BR-008) |
| Movimientos de inventario | Lectura | Crear entrada, salida o ajuste (BR-009 a BR-012) |
| Lotes, consumo, producción, mermas | Lectura | Todas las escrituras (BR-014 a BR-018) |
| Pedidos, comandas, pagos, devoluciones | Lectura + Realtime de comandas | Todas las escrituras (BR-022 a BR-028) |
| Webhook de WhatsApp | — | Verificación, idempotencia y borrador (BR-021) |
| Importación, reportes, exportación, demanda | Vistas de apoyo | Cálculo y archivos (BR-030, BR-031) |
| Archivos de evidencia | Storage (bucket privado `evidencias`) | — |

¿Por qué así? Supabase ya resuelve auth, CRUD y tiempo real sin código propio, y RLS protege los datos aunque alguien llame a la API REST a mano. Pero las reglas que mueven stock necesitan transacciones de varias tablas y validaciones en orden; en FastAPI se escriben, prueban y depuran como código Python normal, y no se reparten entre SQL y TypeScript.

## Capas
### Frontend
```
componente (UI pura) → hook de la feature (TanStack Query / Zustand) → service de la feature → shared/lib (supabase.ts | api.ts)
```
- **Componentes**: solo muestran datos y disparan acciones del hook. Sin `fetch`, sin `supabase`.
- **Hooks**: `useQuery`/`useMutation` con claves de `shared/lib/query-keys.ts`. Invalidan las consultas afectadas al terminar una mutación.
- **Services**: funciones tipadas que llaman a Supabase o a la API y devuelven datos del dominio.
- **Stores (Zustand)**: solo estado de cliente: sesión y perfil (`auth`), preferencias de UI. El estado del servidor vive en TanStack Query, nunca en Zustand.

### Backend
```
router (HTTP, schemas, require_role) → service (reglas BR-xxx, transacción) → repository (SQL parametrizado)
```
- El service abre la transacción con `async with db.transaction()` y llama a uno o varios repositories.
- Los services de una feature pueden llamar al service público de otra (por ejemplo, `pedidos` usa `inventario.service.reservar`), nunca a su repository.
- Errores de negocio como excepciones de `core/errors.py`; un manejador global los convierte en la respuesta estándar (ver `04-api-contracts.md`).

## Autenticación de punta a punta
```mermaid
sequenceDiagram
  participant U as Usuario
  participant W as SPA
  participant A as Supabase Auth
  participant P as Postgres
  participant F as FastAPI
  U->>W: correo y contraseña
  W->>A: signInWithPassword
  A-->>W: sesión (JWT firmado, asimétrico)
  W->>P: select perfil propio (RLS)
  alt perfil inactivo
    W->>A: signOut
    W-->>U: "Tu cuenta está pendiente de aprobación"
  else activo
    W-->>U: dashboard según rol
    W->>F: POST /pedidos/{id}/confirmar (Authorization: Bearer JWT)
    F->>A: JWKS (en caché)
    F->>P: rol y activo del perfil
    F-->>W: 200 / 403
  end
```
- FastAPI verifica el JWT con las claves públicas del endpoint JWKS de Supabase (`/auth/v1/.well-known/jwks.json`), con algoritmo fijado y caché. No usa el JWT secret heredado.
- Las claves `anon` y `service_role` heredadas no se usan: el navegador usa la clave **publicable** y el backend la **secreta** solo para tareas de sistema.

## Flujo crítico: confirmar pedido (BR-022)
```mermaid
sequenceDiagram
  participant W as SPA
  participant F as FastAPI pedidos.service
  participant I as inventario.service
  participant P as Postgres
  W->>F: POST /pedidos/{id}/confirmar
  F->>P: BEGIN
  loop cada ítem
    F->>I: reservar(producto, cantidad)
    I->>P: UPDATE productos SET stock_reservado = stock_reservado + n<br/>WHERE id = $1 AND stock_actual - stock_reservado >= n RETURNING ...
    alt sin filas
      I->>P: reservar lo disponible
    end
  end
  F->>P: INSERT comanda (PENDIENTE o REQUIERE_PRODUCCION, prioridad)
  F->>P: UPDATE pedido estado = CONFIRMADO
  F->>P: COMMIT
  F-->>W: 201 comanda
  P-->>W: Realtime: nueva comanda en el tablero
```

## Despliegue
| Entorno | Frontend | Backend | Base de datos |
| --- | --- | --- | --- |
| Desarrollo (Codespaces) | Vite dev server | `fastapi dev` | Proyecto Supabase en la nube enlazado con `supabase link`; migraciones con `db push` (R-04) |
| Producción | Build estático servido por Nginx | FastAPI + Uvicorn en contenedor | Proyecto Supabase en la nube (región más cercana, ASUNCIÓN: São Paulo) |

En producción el VPS de la tesis (capítulo 5.2) ejecuta Nginx (TLS, archivos de React, proxy a `/api`) y la API en Docker Compose. Supabase reemplaza al contenedor de MongoDB y su servicio de respaldos (ver `open-questions.md`).
