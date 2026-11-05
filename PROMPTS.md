# Prompts para Claude Code

Úsalos en orden, uno por sesión. Antes de cada uno: `git checkout -b fase-N-<nombre>`. Al terminar: revisa el resumen, prueba los criterios de aceptación tú mismo, haz el PR a `main` y recién ahí pasa al siguiente.

Abre la terminal del Codespace y escribe `claude`. Para tareas grandes conviene pedirle primero un plan (modo plan con `Shift+Tab`) y aprobarlo.

---

## Prompt de arranque (solo la primera vez)
```text
Lee CLAUDE.md, README.md, todos los archivos de docs/ (incluidas las imágenes de docs/design/referencias/)
y las skills y reglas de .claude/. No escribas código todavía.
Devuélveme un resumen corto con:
1. La paleta y tipografía que vas a usar (desde docs/05-design-system.md y tokens.css).
2. Qué hace Supabase y qué hace FastAPI, en una tabla.
3. Las 9 fases en una línea cada una.
4. Cualquier contradicción o dato faltante que veas entre los documentos (agrégalo a docs/open-questions.md).
```

## Fase 0 · Scaffold
```text
Ejecuta la fase 0 siguiendo docs/phases/phase-0-scaffold.md al pie de la letra.
- Trabaja las tareas en orden, una por commit (commits convencionales en español).
- Usa las versiones estables actuales de cada librería; si una no es compatible con otra
  (por ejemplo, un plugin con Vite 8), dímelo y propón la alternativa antes de cambiarla.
- No borres ni reemplaces frontend/src/shared/styles/tokens.css ni frontend/src/assets/.
- Al final corre `npm run check`, verifica los 5 criterios de aceptación y dime cómo verificaste
  cada uno. Marca el checklist de la fase.
```

## Fase 1 · Acceso y roles
```text
Ejecuta la fase 1 (docs/phases/phase-1-auth.md). Usa la skill mambru-design para las pantallas:
el login debe ser igual a docs/design/referencias/mambru-login-dashboard.png (panel izquierdo con
el mosaico en SVG, panel derecho con el formulario). Respeta BR-001 a BR-005 y BR-029.
Antes de codificar, muéstrame el plan de archivos que vas a crear. Al terminar, verifica los criterios
de aceptación, incluida una prueba real de login con los dos usuarios del seed.
```

## Fase 2 · Catálogo e inventario
```text
Ejecuta la fase 2 (docs/phases/phase-2-inventario.md) con las skills supabase-db y nueva-feature.
La parte crítica es inventario/service.py: actualizaciones atómicas, movimientos inmutables y el test de
concurrencia de dos salidas sobre el último stock. Ese service lo usarán las fases 3, 4 y 5, así que
expón una interfaz pública pequeña y clara. Verifica los criterios de aceptación al final.
```

## Fase 3 · Compras
```text
Ejecuta la fase 3 (docs/phases/phase-3-compras.md). Comprueba con un test que ninguna respuesta
que recibe un Trabajador contiene precios de compra (RNF-02). La recepción debe usar el service público
de inventario. Verifica los criterios de aceptación al final.
```

## Fase 4 · Producción
```text
Ejecuta la fase 4 (docs/phases/phase-4-produccion.md). Las pantallas de lote y producción son para
tableta: controles de 48 px y una tarea por pantalla. Verifica los criterios de aceptación al final.
```

## Fase 5 · Pedidos, comandas y ventas
```text
Ejecuta la fase 5 (docs/phases/phase-5-pedidos.md). Es la fase más delicada:
- Un solo validador de transiciones de estado (BR-024) en pedidos/service.py.
- Confirmar, entregar, cancelar y devolver, cada uno en una transacción.
- El tablero de comandas se actualiza por Realtime y anima los cambios con la skill motion.
Divide la fase en dos sesiones si se hace larga: (a) tareas 5.1 a 5.6 backend, (b) 5.7 a 5.9 frontend.
Verifica los criterios de aceptación al final.
```

## Fase 6 · WhatsApp
```text
Ejecuta la fase 6 (docs/phases/phase-6-whatsapp.md). Valida la firma sobre el cuerpo crudo de la
petición, responde 200 antes de procesar y garantiza la idempotencia con el índice único.
Escribe docs/whatsapp.md con los pasos para conectar la app de Meta desde el Codespace.
Verifica los criterios de aceptación al final.
```

## Fase 7 · Reportes y dashboard
```text
Ejecuta la fase 7 (docs/phases/phase-7-reportes.md). Para los dashboards sigue la composición de
docs/design/referencias/referencia-dashboard-quantro.png con el estilo y colores de Mambrú (no su
tema oscuro). Agrega a seed.sql un año de ventas de ejemplo para probar. Verifica los criterios al final.
```

## Fase 8 · Calidad y despliegue
```text
Ejecuta la fase 8 (docs/phases/phase-8-calidad-despliegue.md). El objetivo es dejar evidencia de cada
RNF para el capítulo 6 de la tesis en docs/qa/matriz-rnf.md. Para el despliegue, pídeme los datos que
necesites (dominio, VPS, proyecto de Supabase) en vez de inventarlos.
```

---

## Prompts útiles en cualquier momento
```text
Revisa la fase actual contra CLAUDE.md: capas, una regla en un solo lugar, tokens de diseño,
tamaño de archivos y tests por BR. Lista lo que no cumple y corrígelo.
```
```text
Quiero cambiar <X>. Antes de tocar código dime qué archivos cambian, qué reglas BR y qué documentos
de docs/ se ven afectados, y espera mi confirmación.
```
```text
Actualiza docs/ con todo lo que cambió en esta fase (contratos, modelo de datos, open-questions).
```
