# 05 · Sistema de diseño Mambrú

Referencias en `docs/design/referencias/`:
- `mambru-login-dashboard.png`: **fuente principal**. Login y dashboard del Figma de Mambrú.
- `referencia-dashboard-quantro.png`: solo inspiración de **composición** del dashboard (tarjetas KPI con mini gráfico, gráfico de línea, dona, tablas con chips). Su paleta oscura **no** se usa.
- `login-arte-recorte.png`: recorte de la ilustración del login, para reproducirla en SVG.
- Logo: `frontend/src/assets/logo-mambru.png` (sustituir por el SVG del Figma cuando exista).

Todos los valores viven en `frontend/src/shared/styles/tokens.css` (`@theme` de Tailwind 4). Este documento explica su uso.

## Personalidad
Cálida, amigable y ordenada. Mucho blanco, esquinas redondeadas, un solo color protagonista (naranja) y los colores del logo como acentos de estado. Nada de degradados fuertes ni sombras pesadas: la marca la ponen el logo, el mosaico del login y el naranja.

## Color
| Token | Hex | Origen | Uso |
| --- | --- | --- | --- |
| `primary` | `#FBA84C` | Figma: botón "Ingresar", ítem activo, barra destacada | Botón principal, ítem activo del menú, dato destacado en gráficos |
| `primary-hover` | `#F59A36` | derivado | Hover y pressed del primario |
| `primary-soft` | `#F9E6D1` | Figma: barras secundarias | Barras no destacadas, fondo de chips, filas seleccionadas |
| `bg` | `#F3F3F3` | Figma: fondo del dashboard | Fondo de la app |
| `surface` | `#FFFFFF` | Figma: tarjetas y barra lateral | Tarjetas, barra lateral, modales |
| `surface-tint` | `#F8FCFF` | Figma: tarjeta del gráfico | Tarjeta de gráfico principal |
| `text` | `#1A1A1A` | Figma | Texto principal |
| `muted` | `#757575` | Figma `#888888` oscurecido | Texto secundario, etiquetas |
| `border` / `input-border` | `#E6E1DA` / `#BDBDBD` | Figma (inputs) | Divisores / bordes de campos |
| `mosaic-*` | amarillo `#FFCF21`, verde `#B3D547`, azul `#1B9AD9`, coral `#F99157`, naranja `#F7B25E` | muestreado de la ilustración | Solo el arte del login y acentos de tarjetas del dashboard |

**Estados** (fondo suave + texto oscuro, contraste AA):
| Estado | Fondo | Texto | Usar para |
| --- | --- | --- | --- |
| success | `#EEF6D6` | `#4F6B0F` | Entregado, Lista, Recibida, Activo |
| warning | `#FFF5CC` | `#7A5C00` | Stock bajo, Requiere producción, Parcial, Pendiente de aprobación |
| info | `#DEF0FA` | `#0D5F88` | En alistamiento, En proceso, Confirmado |
| danger | `#FBE3E3` | `#9E2A2A` | Cancelado, errores, merma |
| neutral | `#F3F3F3` | `#757575` | Borrador, Inactivo |

Los estados se muestran como chip `rounded-pill` con un punto de color a la izquierda; el texto nunca depende solo del color.

## Tipografía
ASUNCIÓN: **Outfit** (Google Fonts, pesos 400, 500, 600), por las formas geométricas y redondeadas del Figma. Confirmar con el archivo original.

| Rol | Tamaño / interlineado | Peso |
| --- | --- | --- |
| Título de login ("Ingresar") | 40 / 48 | 500 |
| Título de página ("Hola Laura") | 28 / 36 | 600 |
| Título de tarjeta | 16 / 24 | 600 |
| KPI | 32 / 40 | 600, `tabular-nums` |
| Cuerpo | 15 / 22 | 400 |
| Etiqueta y secundario | 13 / 18 | 400, `muted` |

## Espaciado, radios y sombras
- Escala base de 4 px (la de Tailwind). Padding de tarjeta 20–24 px; separación entre tarjetas 16 px; márgenes de página 32 px en escritorio, 16 px en celular.
- Radios: `rounded-card` 16 px (tarjetas, modales), `rounded-control` 12 px (inputs, botones), `rounded-pill` (ítem activo del menú, chips).
- Sombras: `shadow-card` (tarjetas, casi imperceptible); `shadow-pop` (menús, modales, toasts).
- Densidad: cómoda. Filas de tabla de 52 px; en vistas del Trabajador, controles de al menos 48 px de alto.

## Layout
- **Barra lateral** (240 px, `surface`): logo arriba; ítems con ícono lucide de 18 px + texto; ítem activo como píldora `primary` con texto blanco; "Salir" anclado abajo. En < 1024 px se convierte en cajón desplegable.
- **Cabecera** (sin fondo, sobre `bg`): "Hola {nombre} 👋" + "Buenos días/tardes/noches" según la hora; a la derecha buscador, campana con punto de notificación y avatar con nombre y correo.
- **Contenido**: grilla de 12 columnas, máx. 1440 px. Dashboard: fila de 4 KPI, luego gráfico principal (8 col) + lateral (4 col), luego tablas.
- **Menú por rol**: se arma desde `shared/config/navigation.ts` filtrando por rol.
  - Administrador: Inicio, Pedidos, Comandas, Producción, Inventario, Compras, Clientes, Reportes, Usuarios.
  - Trabajador: Inicio, Pedidos, Comandas, Producción, Inventario, Recepción.

## Login (igual al Figma)
Pantalla partida 50/50 en escritorio; en celular solo el formulario con una franja superior de 96 px del mosaico.
- **Izquierda**: componente `LoginArt` en SVG: mosaico de triángulos irregulares con los 5 colores `mosaic-*`, una "M" manuscrita blanca grande y una corona de trazos blancos encima. Reproducirlo a partir de `login-arte-recorte.png`; si el Figma exporta el SVG, usar ese archivo y borrar el generado.
- **Derecha** (`surface`, contenido centrado, ancho máx. 360 px): logo (120 px), título "Ingresar", campos "Correo Electrónico" y "Contraseña" (borde `input-border`, 48 px de alto, `rounded-control`), botón ancho "Ingresar" (`primary`, texto blanco 18 px, 600), enlace "recuperar contraseña" (13 px, 600). Agregado al Figma: "¿No tienes cuenta? Regístrate". Pie: "Términos y Servicios" y "Política de Privacidad" en amarillo de marca.
- Registro, "recuperar contraseña" y "cuenta pendiente" reutilizan el mismo layout (`AuthLayout`) cambiando solo el panel derecho.

## Componentes base (`shared/ui/`)
`Button` (primary, secondary, ghost, danger; tamaños md y lg), `Input`, `Select`, `Field` (etiqueta + error), `Card`, `StatCard` (KPI con variación y mini gráfico), `Badge` (estados de arriba), `DataTable` (orden, vacío, carga; prop `tarjeta` para la vista de celular bajo 768 px), `Modal` (centrado; en celular sube desde abajo), `Drawer`, `Tabs` (tamaño `lg` de 48 px para vistas del Trabajador), `Switch`, `Paginacion`, `EmptyState`, `Skeleton`, `Toast`, `PageHeader`.

**Barra de nivel de stock** (`features/inventario/NivelStock`): danger bajo el mínimo, warning hasta 120 % del mínimo, success por encima; el mínimo es una marca en la mitad de la barra y el nivel siempre va también como `Badge` con texto. Cada uno en un archivo, con variantes por props tipadas y clases desde tokens. Nada de librerías de componentes completas.

Gráficos con Recharts 3: barras con radio 8 px, color `primary-soft` y la barra destacada en `primary`; líneas de 2 px; sin cuadrícula vertical; tooltips con `shadow-pop`.

## Movimiento
Sigue la skill `motion`. Resumen:
- Duraciones: 120 ms (hover, press), 200 ms (aparecer, cambiar pestaña), 320 ms (modales, cajón).
- Curva `ease-out-soft`. Solo `opacity` y `transform`.
- Usos con propósito: entrada escalonada de tarjetas del dashboard (40 ms entre tarjetas, una sola vez), tarjetas del tablero de comandas que se mueven de columna con `layout` de Motion, conteo de KPI al cargar, feedback de botón al presionar (scale 0.98).
- Con `prefers-reduced-motion`, todo queda en fundido o sin animación (`useReducedMotion` de Motion + regla global en `tokens.css`).

## Accesibilidad (RNF-11)
- Foco visible en todos los controles (anillo `info`).
- El texto blanco sobre `primary` tiene contraste 1,9:1 (no cumple AA). Se mantiene por fidelidad al Figma solo en el botón grande del login y en el ítem activo del menú, ambos con texto de 18 px o más y peso 600. Ver `open-questions.md`.
- Objetivos táctiles de 44 px mínimo; 48 px en vistas del Trabajador.
- Probar a 360, 768 y 1366 px sin desplazamiento horizontal.
