# Fase 1 · Acceso, roles y estructura de la app

**Objetivo:** login, registro, recuperación de contraseña y cierre de sesión funcionando con Supabase Auth; la app protegida por rol con su barra lateral y cabecera; el Administrador aprueba usuarios.

**Depende de:** fase 0. **Casos de uso:** CUS-01, CUS-02, CUS-03. **RNF:** 01, 02, 03, 11, 14.
**Reglas:** BR-001, BR-002, BR-003, BR-004, BR-005, BR-029.
**Fuera:** pantallas de negocio (solo marcadores de posición en el menú).

## Archivos
`supabase/migrations/0002_perfiles.sql`, `supabase/seed.sql`, `backend/app/core/{security.py, deps.py}`, `backend/app/features/usuarios/`, `frontend/src/features/{auth, usuarios, dashboard}/`, `frontend/src/shared/layout/`, `frontend/src/shared/config/{navigation.ts, roles.ts}`, `frontend/src/assets/LoginArt.tsx`.

## Tareas
- [x] **1.1 Migración de perfiles (2 h).** Tablas `perfiles` y `app_config`, trigger `on_auth_user_created` (BR-002), funciones `es_activo()` y `es_admin()`, RLS y privilegios de `perfiles` según `03-data-model.md`. En `seed.sql`: `registro_auto_activo = true`, un Administrador (`admin@mambru.test` / `Mambru2026!`) y un Trabajador (`trabajador@mambru.test` / `Mambru2026!`) creados en `auth.users` con su perfil activo. Desactiva la confirmación de correo en `config.toml`.
- [x] **1.2 Seguridad del backend (2 h).** `core/security.py`: cliente JWKS de PyJWT con caché sobre `${SUPABASE_URL}/auth/v1/.well-known/jwks.json`, algoritmos fijados (ES256/RS256), valida `aud` y `exp`. `core/deps.py`: `current_user` (lee rol y activo de `perfiles`; 401 si el token falla, 403 si está inactivo) y `require_role(*roles)`. `GET /api/v1/me`.
- [x] **1.3 Gestión de usuarios en API (1 h).** `features/usuarios/`: `PATCH /usuarios/{id}` (solo Administrador, BR-005); un Administrador no puede desactivarse a sí mismo.
- [x] **1.4 Store y service de auth (2 h).** `features/auth/services/auth.service.ts` (`ingresar`, `registrarse`, `recuperarContrasena`, `actualizarContrasena`, `salir`, `obtenerPerfil`), traduce errores de Supabase al español (BR-003). `features/auth/store/useAuthStore.ts` (sesión y perfil) sincronizado con `onAuthStateChange`. Hook `useSesion()`.
- [x] **1.5 `AuthLayout` y arte del login (2–3 h).** `shared/layout/AuthLayout.tsx` (50/50, responsivo) y `LoginArt.tsx` en SVG fiel a `docs/design/referencias/login-arte-recorte.png` (mosaico, "M" manuscrita, corona). Ver `05-design-system.md`.
- [x] **1.6 Pantallas de acceso (2–3 h).** `LoginPage` idéntica al Figma (+ enlace a registro), `RegistroPage` (nombre, correo, contraseña y confirmación, requisitos de contraseña que se marcan en verde: 8+ caracteres, una letra, un número), `RecuperarPage` (correo → mensaje genérico de envío), `NuevaContrasenaPage` (desde el enlace del correo; en local se ve en Mailpit, puerto 54324), `CuentaPendientePage`. Formularios con React Hook Form + Zod.
- [x] **1.7 Rutas protegidas (1–2 h).** `ProtectedRoute` (exige sesión y perfil activo; opcionalmente roles). `/acceso-restringido`. Redirección tras login a `/`. Las rutas de cada feature se declaran en su `routes.tsx` con `roles`.
- [x] **1.8 Shell de la app (2–3 h).** `AppShell`, `Sidebar` (desde `shared/config/navigation.ts`, filtrado por rol, ítem activo en píldora, "Salir" abajo, cajón en < 1024 px), `Header` (saludo según la hora, buscador visual, campana, avatar). Marcadores de posición para los módulos de las fases siguientes con `EmptyState` "Disponible en la fase N".
- [x] **1.9 Usuarios en el frontend (2 h).** `features/usuarios/`: tabla con pestañas "Todos" y "Pendientes de aprobación" (con contador), cajón para cambiar rol y activar. Lectura con Supabase (RLS), escritura con `PATCH /usuarios/{id}`.
- [x] **1.10 Dashboard vacío (1 h).** `features/dashboard/DashboardPage.tsx` con el saludo y 4 `StatCard` con datos de ejemplo marcados como tales (se conectan en la fase 7).

## Criterios de aceptación
1. Me registro y, con `registro_auto_activo = true`, entro directo; con `false`, veo la pantalla de cuenta pendiente y no puedo entrar hasta que el Administrador me active.
2. Con credenciales incorrectas veo "Correo o contraseña incorrectos" (mismo texto si el correo no existe).
3. El Trabajador no ve Compras, Reportes ni Usuarios en el menú; si escribe la URL ve "Acceso restringido"; si llama a `PATCH /usuarios/{id}` recibe 403.
4. Recuperar contraseña envía el correo (visible en Mailpit) y permite fijar una nueva.
5. Recargar la página mantiene la sesión; "Salir" la cierra y vuelve a `/login`.
6. El login coincide con el Figma a 1440 px y es usable a 360 px.

## Cierre (2026-11-05)
Contra el proyecto Supabase en la nube (R-04): `npm run db:push` reemplaza a `db:reset` (que borraría la base remota). Verificación en navegador con Playwright + Chromium instalados fuera del proyecto, y `npm run dev` levantado.

| Criterio | Verificación | Estado |
| --- | --- | --- |
| 1 | Con `registro_auto_activo = true`, el registro nuevo entra directo a `/` como TRABAJADOR. Con `false`, el registro y el login posterior van a `/cuenta-pendiente`; el Administrador lo activa desde el cajón de Usuarios y luego el login entra a `/`. Los requisitos de contraseña se marcan en verde (3 de 3). | Cumplido |
| 2 | Contraseña incorrecta y correo inexistente muestran "Correo o contraseña incorrectos" (test `LoginPage.test.tsx` + navegador). | Cumplido |
| 3 | Menú del Trabajador: Inicio, Pedidos, Comandas, Producción, Inventario, Recepción. `/compras`, `/reportes` y `/usuarios` → "Acceso restringido". `PATCH /api/v1/usuarios/{id}` con su token real de Supabase → 403 `SIN_PERMISO`. | Cumplido |
| 4 | "Recuperar contraseña" muestra el mensaje genérico. En la nube no hay Mailpit y el SMTP integrado solo envía al equipo (Q-23): el mismo enlace se obtuvo con `auth/v1/admin/generate_link`. Abre `/nueva-contrasena`, la nueva contraseña entra y la anterior se rechaza. | Cumplido (correo real pendiente de SMTP propio) |
| 5 | Recargar mantiene la sesión ("Hola Carlos"); "Salir" vuelve a `/login` y abrir `/` después redirige a `/login`. | Cumplido |
| 6 | Login comparado con `mambru-login-dashboard.png` a 1440 px (diferencias abajo). Sin desplazamiento horizontal a 360, 768 y 1366 px en login y registro, y a 360 px en Inicio y Usuarios. | Cumplido |

Diferencias del login frente al Figma a 1440 px:
- `LoginArt` es un redibujo: el reparto de triángulos es aproximado; la "M" es un trazo uniforme de 9 px, menos caligráfico que el original; la corona no tiene los trazos internos de color. Reemplazar por el SVG exportado del Figma cuando exista.
- El pie ("Creado por Backup Studio") queda al fondo del panel; en el Figma está más cerca del formulario.
- Se agregaron "¿No tienes cuenta? Regístrate" y el botón de mostrar u ocultar la contraseña (pedidos para la fase).
- El logo es el PNG de `assets/`, no el vectorial del Figma; la tipografía es Outfit (Q-06).

## Tests mínimos
- Backend: token válido → 200 en `/me`; sin token → 401; token alterado → 401; perfil inactivo → 403; Trabajador en `PATCH /usuarios` → 403; Administrador activa a un usuario → 200.
- SQL (en pytest): un usuario nuevo en `auth.users` crea un perfil `TRABAJADOR`; un Trabajador no puede actualizar su propio `rol`.
- Frontend: `ProtectedRoute` redirige sin sesión; `LoginPage` muestra el error genérico; validación de contraseña de `RegistroPage`.
