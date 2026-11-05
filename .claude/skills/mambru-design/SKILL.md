---
name: mambru-design
description: Usar al crear o modificar cualquier pantalla, componente o estilo del frontend de Mambrú (login, layout, tablas, tarjetas, gráficos, estados).
---

# Diseño Mambrú

1. Lee `docs/05-design-system.md` y mira las imágenes de `docs/design/referencias/` antes de diseñar una pantalla nueva. La fuente principal es `mambru-login-dashboard.png`; la de Quantro solo inspira la composición del dashboard.
2. Usa únicamente las utilidades generadas desde `frontend/src/shared/styles/tokens.css` (`bg-primary`, `text-muted`, `rounded-card`, `shadow-card`…). Si necesitas un valor nuevo, agrégalo como token y avísalo; nunca escribas un hex en un componente.
3. Antes de crear un componente, revisa `shared/ui/`. Si existe, extiéndelo con una prop; si se usará en dos features, va a `shared/ui/`.
4. Toda vista resuelve cargando, vacío, error y con datos (`07-conventions.md`).
5. Jerarquía: un solo botón primario por vista; acciones secundarias en `secondary` o `ghost`; acciones destructivas en `danger` con confirmación.
6. Estados con `Badge` y el mapa de colores de `05-design-system.md`, siempre con texto, nunca solo color.
7. Vistas del Trabajador: controles de 48 px, textos de 16 px mínimo, una tarea principal por pantalla.
8. Revisa a 360, 768 y 1440 px. Sin desplazamiento horizontal.
9. Identidad: blanco y aire, esquinas redondeadas, naranja como único protagonista, colores del logo como acentos. Evita estilos genéricos de plantilla (degradados morados, sombras pesadas, bordes grises duros).
