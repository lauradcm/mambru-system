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
| Q-14 | Región del proyecto Supabase. | ASUNCIÓN: São Paulo (`sa-east-1`), la más cercana a Lima. | — | Latencia |
| Q-15 | Carga de la fuente Outfit. | ASUNCIÓN: `<link>` de Google Fonts en `index.html` (sin `@fontsource`, para no sumar librerías). Requiere internet. | — | Bajo |
| Q-16 | `cn.ts` sin `clsx` ni `tailwind-merge` (no están en el stack). | ASUNCIÓN: helper propio que une clases; las variantes no se pisan entre sí. | — | Bajo |
| Q-17 | `providers.tsx` debe incluir `Toaster`, pero `Toast` no está en la tarea 0.4. | ASUNCIÓN: se agrega cuando exista `Toast` (fase 1). | — | Ninguno |
| Q-18 | `rpc('version_db')` de la prueba de humo se llama sin login. | ASUNCIÓN: `grant execute` a `anon` y `authenticated` en fase 0; en fase 1 se limita a `authenticated` o se elimina. | — | Bajo |
| Q-19 | En Codespaces desde el navegador, `localhost:8000` no es accesible. | ASUNCIÓN: `.env` con localhost (VS Code de escritorio o reenvío de puertos); en Codespaces web usar la URL `*.app.github.dev` en `VITE_API_URL` y `CORS_ORIGINS`. | — | Bajo |
| Q-20 | `06-folder-structure.md` nombra la raíz `mambru-erp/`; el repositorio es `mambru-system`. | ASUNCIÓN: solo es el nombre; la estructura interna se respeta. | — | Ninguno |
| Q-21 | La prueba de humo (0.8) necesita service y hook, y no hay feature para ella. | Aprobado: feature temporal `features/sistema/`; se elimina o reconvierte en fase 1. | — | Ninguno |
| Q-22 | Tests de backend contra base de datos (testing.md dice "Supabase local"). | ASUNCIÓN: en fase 0 los tests no abren el pool; en fase 1 se define si se usa un proyecto o branch de Supabase de pruebas. | Asesor | Medio |

## Resueltas
| # | Decisión | Fecha |
| --- | --- | --- |
| R-01 | Base de datos y plataforma: Supabase reemplaza MongoDB. | 2026-11-04 |
| R-02 | Frontend: React + Vite + TypeScript (no Next.js). | 2026-11-04 |
| R-03 | Backend propio con FastAPI para la lógica de negocio, junto con Supabase. | 2026-11-04 |
| R-04 | Desarrollo contra un proyecto Supabase en la nube, no Supabase local (Docker). Los scripts `db:push`/`db:types` usan `DATABASE_URL` de `backend/.env` (`--db-url`), sin `supabase link`. | 2026-11-05 |
