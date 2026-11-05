# Fase 1 · Acceso, roles y estructura de la app

**Objetivo:** login, registro, recuperación de contraseña y cierre de sesión funcionando con Supabase Auth; la app protegida por rol con su barra lateral y cabecera; el Administrador aprueba usuarios.

**Depende de:** fase 0. **Casos de uso:** CUS-01, CUS-02, CUS-03. **RNF:** 01, 02, 03, 11, 14.
**Reglas:** BR-001, BR-002, BR-003, BR-004, BR-005, BR-029.
**Fuera:** pantallas de negocio (solo marcadores de posición en el menú).

## Archivos
`supabase/migrations/0002_perfiles.sql`, `supabase/seed.sql`, `backend/app/core/{security.py, deps.py}`, `backend/app/features/usuarios/`, `frontend/src/features/{auth, usuarios, dashboard}/`, `frontend/src/shared/layout/`, `frontend/src/shared/config/{navigation.ts, roles.ts}`, `frontend/src/assets/LoginArt.tsx`.

## Tareas
- [ ] **1.1 Migración de perfiles (2 h).** Tablas `perfiles` y `app_config`, trigger `on_auth_user_created` (BR-002), funciones `es_activo()` y `es_admin()`, RLS y privilegios de `perfiles` según `03-data-model.md`. En `seed.sql`: `registro_auto_activo = true`, un Administrador (`admin@mambru.test` / `Mambru2026!`) y un Trabajador (`trabajador@mambru.test` / `Mambru2026!`) creados en `auth.users` con su perfil activo. Desactiva la confirmación de correo en `config.toml`.
- [ ] **1.2 Seguridad del backend (2 h).** `core/security.py`: cliente JWKS de PyJWT con caché sobre `${SUPABASE_URL}/auth/v1/.well-known/jwks.json`, algoritmos fijados (ES256/RS256), valida `aud` y `exp`. `core/deps.py`: `current_user` (lee rol y activo de `perfiles`; 401 si el token falla, 403 si está inactivo) y `require_role(*roles)`. `GET /api/v1/me`.
- [ ] **1.3 Gestión de usuarios en API (1 h).** `features/usuarios/`: `PATCH /usuarios/{id}` (solo Administrador, BR-005); un Administrador no puede desactivarse a sí mismo.
- [ ] **1.4 Store y service de auth (2 h).** `features/auth/services/auth.service.ts` (`ingresar`, `registrarse`, `recuperarContrasena`, `actualizarContrasena`, `salir`, `obtenerPerfil`), traduce errores de Supabase al español (BR-003). `features/auth/store/useAuthStore.ts` (sesión y perfil) sincronizado con `onAuthStateChange`. Hook `useSesion()`.
- [ ] **1.5 `AuthLayout` y arte del login (2–3 h).** `shared/layout/AuthLayout.tsx` (50/50, responsivo) y `LoginArt.tsx` en SVG fiel a `docs/design/referencias/login-arte-recorte.png` (mosaico, "M" manuscrita, corona). Ver `05-design-system.md`.
- [ ] **1.6 Pantallas de acceso (2–3 h).** `LoginPage` idéntica al Figma (+ enlace a registro), `RegistroPage` (nombre, correo, contraseña y confirmación, requisitos de contraseña que se marcan en verde: 8+ caracteres, una letra, un número), `RecuperarPage` (correo → mensaje genérico de envío), `NuevaContrasenaPage` (desde el enlace del correo; en local se ve en Mailpit, puerto 54324), `CuentaPendientePage`. Formularios con React Hook Form + Zod.
- [ ] **1.7 Rutas protegidas (1–2 h).** `ProtectedRoute` (exige sesión y perfil activo; opcionalmente roles). `/acceso-restringido`. Redirección tras login a `/`. Las rutas de cada feature se declaran en su `routes.tsx` con `roles`.
- [ ] **1.8 Shell de la app (2–3 h).** `AppShell`, `Sidebar` (desde `shared/config/navigation.ts`, filtrado por rol, ítem activo en píldora, "Salir" abajo, cajón en < 1024 px), `Header` (saludo según la hora, buscador visual, campana, avatar). Marcadores de posición para los módulos de las fases siguientes con `EmptyState` "Disponible en la fase N".
- [ ] **1.9 Usuarios en el frontend (2 h).** `features/usuarios/`: tabla con pestañas "Todos" y "Pendientes de aprobación" (con contador), cajón para cambiar rol y activar. Lectura con Supabase (RLS), escritura con `PATCH /usuarios/{id}`.
- [ ] **1.10 Dashboard vacío (1 h).** `features/dashboard/DashboardPage.tsx` con el saludo y 4 `StatCard` con datos de ejemplo marcados como tales (se conectan en la fase 7).

## Criterios de aceptación
1. Me registro y, con `registro_auto_activo = true`, entro directo; con `false`, veo la pantalla de cuenta pendiente y no puedo entrar hasta que el Administrador me active.
2. Con credenciales incorrectas veo "Correo o contraseña incorrectos" (mismo texto si el correo no existe).
3. El Trabajador no ve Compras, Reportes ni Usuarios en el menú; si escribe la URL ve "Acceso restringido"; si llama a `PATCH /usuarios/{id}` recibe 403.
4. Recuperar contraseña envía el correo (visible en Mailpit) y permite fijar una nueva.
5. Recargar la página mantiene la sesión; "Salir" la cierra y vuelve a `/login`.
6. El login coincide con el Figma a 1440 px y es usable a 360 px.

## Tests mínimos
- Backend: token válido → 200 en `/me`; sin token → 401; token alterado → 401; perfil inactivo → 403; Trabajador en `PATCH /usuarios` → 403; Administrador activa a un usuario → 200.
- SQL (en pytest): un usuario nuevo en `auth.users` crea un perfil `TRABAJADOR`; un Trabajador no puede actualizar su propio `rol`.
- Frontend: `ProtectedRoute` redirige sin sesión; `LoginPage` muestra el error genérico; validación de contraseña de `RegistroPage`.
