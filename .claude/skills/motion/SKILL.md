---
name: motion
description: Usar al agregar animaciones o transiciones en el frontend (Motion 12, `motion/react`).
---

# Movimiento

Principio: una animación existe solo si ayuda a entender qué cambió. Si dudas, no animes.

- Importa desde `motion/react`. Envuelve variantes reutilizables en `shared/lib/motion.ts` (`fadeIn`, `slideUp`, `stagger`) en lugar de repetir objetos.
- Duraciones y curva desde los tokens: 120 ms (hover, press), 200 ms (entrar, cambiar pestaña), 320 ms (modal, cajón). Curva `ease-out-soft` = `[0.2, 0.8, 0.2, 1]`.
- Anima solo `opacity` y `transform` (x, y, scale). Nunca `width`, `height` ni colores de fondo en listas largas.
- Usos aprobados: entrada escalonada de tarjetas del dashboard (una vez por montaje, 40 ms de separación), `layout` y `AnimatePresence` en el tablero de comandas, `whileTap={{ scale: 0.98 }}` en botones, fundido de toasts, conteo de KPI al cargar.
- Prohibido: animaciones en bucle, rebotes, parallax, animar cada fila de una tabla, retrasar la interacción.
- Accesibilidad: usa `useReducedMotion()`; si es verdadero, reemplaza movimiento por fundido de 120 ms o nada. La regla global de `tokens.css` es el respaldo, no la solución.
