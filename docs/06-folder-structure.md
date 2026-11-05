# 06 · Estructura de carpetas

```
mambru-erp/
├── CLAUDE.md                 # instrucciones para Claude Code
├── PROMPTS.md                # prompt de cada fase
├── package.json              # scripts raíz (dev, check, db:*) y Supabase CLI
├── .devcontainer/            # Codespaces
├── .claude/{skills,rules}/   # conocimiento del proyecto para el agente
├── .github/workflows/ci.yml  # CI (fase 0)
├── docs/                     # fuente de verdad
├── supabase/
│   ├── config.toml
│   ├── migrations/           # un archivo SQL por fase: 0001_base.sql, 0002_inventario.sql…
│   └── seed.sql              # Administrador de prueba y datos de ejemplo
├── frontend/
│   └── src/
│       ├── main.tsx
│       ├── app/
│       │   ├── router.tsx        # junta las rutas que exporta cada feature
│       │   ├── providers.tsx     # QueryClientProvider, Toaster
│       │   └── query-client.ts
│       ├── shared/
│       │   ├── ui/               # componentes base (un archivo cada uno)
│       │   ├── layout/           # AppShell, Sidebar, Header, AuthLayout
│       │   ├── lib/              # supabase.ts, api.ts, query-keys.ts, format.ts, cn.ts
│       │   ├── hooks/            # hooks genéricos (useDebounce, useMediaQuery)
│       │   ├── config/           # navigation.ts (menú por rol), roles.ts
│       │   ├── styles/           # tokens.css
│       │   └── types/            # database.ts (generado), api.ts
│       ├── assets/               # logo, arte del login
│       └── features/
│           ├── auth/             # login, registro, recuperar, sesión
│           ├── dashboard/
│           ├── usuarios/
│           ├── inventario/       # materiales, productos, recetas, movimientos, alertas
│           ├── compras/          # proveedores, cotizaciones, compras, recepción
│           ├── produccion/       # lotes, consumo, producción, mermas, metas
│           ├── pedidos/          # clientes, pedidos, comandas, entregas, pagos, devoluciones
│           └── reportes/         # reportes, importación, demanda
└── backend/
    ├── pyproject.toml
    ├── app/
    │   ├── main.py               # crea la app, CORS, manejador de errores, incluye routers
    │   ├── core/
    │   │   ├── config.py         # Settings (pydantic-settings)
    │   │   ├── db.py             # pool de psycopg y helper de transacción
    │   │   ├── security.py       # verificación de JWT por JWKS
    │   │   ├── deps.py           # current_user, require_role
    │   │   └── errors.py         # excepciones de negocio y su respuesta
    │   └── features/
    │       ├── usuarios/  inventario/  compras/  produccion/
    │       ├── pedidos/   whatsapp/    reportes/  dashboard/
    │       └── <feature>/{router.py, schemas.py, service.py, repository.py}
    └── tests/
        ├── conftest.py           # base de datos de prueba y usuarios con token
        └── features/<feature>/test_*.py
```

## Anatomía de una feature del frontend
```
features/pedidos/
├── components/     # PedidosTable.tsx, PedidoForm.tsx, ComandaCard.tsx…
├── hooks/          # usePedidos.ts, useConfirmarPedido.ts (TanStack Query)
├── store/          # solo si hay estado de cliente propio (filtros persistentes)
├── services/       # pedidos.service.ts (Supabase y API)
├── types/          # pedido.types.ts (tipos de dominio y esquemas Zod)
├── pages/          # PedidosPage.tsx, NuevoPedidoPage.tsx (componen componentes)
├── routes.tsx      # rutas de la feature con roles permitidos
└── index.ts        # API pública de la feature: routes y lo que otras necesiten
```
Las carpetas vacías no se crean: si una feature no necesita `store/`, no lo tiene.

## Por qué así
- **Por dominio, no por tipo de archivo**: un cambio en pedidos se hace dentro de `features/pedidos/` y del backend `features/pedidos/`, con el mismo nombre en ambos lados.
- **`index.ts` como frontera**: lo que no se exporta ahí es privado de la feature. Así se puede reescribir el interior sin romper a las demás.
- **`shared/` sin dominio**: si un archivo de `shared/` necesita saber qué es un pedido, pertenece a `features/pedidos/`.
- **Rutas registradas por la feature**: agregar un módulo no obliga a tocar el menú y el router a mano en varios lugares; `router.tsx` y `navigation.ts` leen lo que exporta cada `routes.tsx`.
