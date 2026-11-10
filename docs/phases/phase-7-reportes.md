# Fase 7 · Reportes, planificación y dashboard

**Objetivo:** importar el histórico de ventas, generar y exportar reportes con comparación de periodos, estimar la demanda y conectar los dashboards de ambos roles a datos reales.

**Depende de:** fases 3, 4 y 5. **Casos de uso:** CUS-30 a CUS-33 (y CUS-19 en el dashboard). **RNF:** 02, 05.
**Reglas:** BR-030, BR-031.
**Fuera:** modelos de pronóstico avanzados.

## Archivos
`backend/app/features/{reportes, dashboard}/`, `frontend/src/features/{reportes, dashboard}/`, migración `0008_reportes.sql` solo si hacen falta vistas o índices (no hizo falta; además `0008` ya estaba usado, Q-82).

## Tareas
- [x] **7.1 Importar histórico (2–3 h).** `POST /ventas/importar` con openpyxl y csv: columnas esperadas (fecha, código de producto, cantidad, precio, cliente opcional), validación de todas las filas antes de insertar (BR-030), inserción por lotes con fuente `HISTORICO`. Plantilla descargable desde la interfaz.
- [x] **7.2 Reportes en API (2–3 h).** `GET /reportes/{tipo}` para inventario, producción, ventas y mermas, con consultas de agregación y comparación de periodos.
- [x] **7.3 Exportación (2 h).** `GET /reportes/{tipo}/exportar` a Excel (openpyxl) y PDF (fpdf2) con el logo y los colores de la marca.
- [x] **7.4 Estimación de demanda (2 h).** `GET /demanda/{producto_id}` con promedio móvil de 3 meses (BR-031) y meta mensual.
- [x] **7.5 Pantallas de reportes y demanda (2–3 h).** Tarjetas de tipo de reporte, filtros, gráfico comparativo, tabla, botones de exportar; importación con arrastrar y soltar y lista de filas inválidas; gráfico de demanda (real, estimada punteada, meta).
- [x] **7.6 Dashboards reales (2–3 h).** `GET /dashboard` según rol. Administrador: ventas del mes, pedidos de hoy, comandas pendientes, materiales bajo mínimo, ingresos mensuales (barras como el Figma), producción vs. meta, pedidos recientes, alertas. Trabajador: tareas del día y entregas de hoy. Entrada escalonada y conteo de KPI con Motion.

## Criterios de aceptación
1. Un archivo con una fila inválida no importa nada y muestra el número y motivo de la fila.
2. El reporte de ventas compara correctamente dos periodos elegidos.
3. La estimación de un producto con ventas 100, 120 y 140 en los últimos 3 meses es 120.
4. El Trabajador recibe 403 en todos los endpoints de reportes y demanda.
5. Los dashboards cargan en menos de 3 s con un año de datos de ejemplo.

## Tests mínimos
Importación válida e inválida, agregaciones de cada reporte con datos fijos, promedio móvil, permisos.

## Cierre (2026-11-09)
Contra el proyecto Supabase en la nube (R-04): no hubo migración (Q-82), así que `db:push` y `db:types` no cambian. `npm run check` en verde (Biome, `tsc -b`, 101 tests de Vitest; Ruff y 265 tests de pytest, de ellos 43 nuevos de reportes y dashboard). Librerías nuevas aprobadas por el usuario: `openpyxl` y `fpdf2`. Navegador: Playwright + Chromium fuera del proyecto con `npm run dev`, Administrador a 1440 y 360 px y Trabajador a 768 px, sin errores de JavaScript.

Datos de ejemplo: `backend/scripts/generar_historico.py` arma un año de ventas en el formato de la plantilla (855 filas, 01/11/2025 al 31/10/2026). Se importó desde la pantalla "Importar histórico" a la base de desarrollo.

| Criterio | Verificación | Estado |
| --- | --- | --- |
| 1 | `test_br030_una_fila_invalida_no_importa_nada` (8 filas: 7 inválidas con número y motivo, 0 ventas insertadas), `test_archivo_ilegible_se_rechaza` y `FilasInvalidas.test`. En el navegador, el archivo de ejemplo con un código inexistente mostró "No se importó ninguna venta: hay 1 fila con errores · Fila 12 · El producto «NO-EXISTE» no existe." y no insertó nada; el archivo corregido importó 855 ventas (S/ 55,806.00) en 1.8 s. | Cumplido |
| 2 | `test_reporte_de_ventas_compara_dos_periodos_elegidos` (mayo 2019 frente a mayo 2018: S/ 30 frente a S/ 6, +400 %, serie alineada día a día y unidades por producto) y `test_periodo_de_comparacion_elegido`. En el navegador: marzo 2026 frente a diciembre 2025 → S/ 5,749.90 frente a S/ 7,943.70 (−27.6 %), gráfico de barras pareadas y tabla por producto; se exportó a Excel y PDF (`reporte-ventas-2026-03-01-a-2026-03-31.*`), revisados. | Cumplido |
| 3 | `test_br031_100_120_140_estima_120` y `test_br031_demanda_con_datos_fijos` (febrero 100, marzo 120, abril 140 → estimado de mayo 120; meta mensual 150). En el navegador, la pestaña Demanda muestra lo vendido, el estimado punteado y la meta. | Cumplido |
| 4 | `test_br004_trabajador_recibe_403` (los 4 reportes, exportar, plantilla y demanda) y `test_br004_trabajador_no_importa`. En el navegador, el Trabajador no ve "Reportes" en el menú y `/reportes` muestra "Acceso restringido". | Cumplido |
| 5 | Con el año de ventas importado: `GET /dashboard` en 0.74 s (Administrador; antes de leer en paralelo, 1.26 s) y 0.49 s (Trabajador), desde el Codespace hasta us-west-2. En el navegador (servidor de desarrollo), la página de Inicio del Administrador cargó en 1.9–2.3 s y la del Trabajador en 0.8 s. | Cumplido |

Otras comprobaciones:
- Los cuatro reportes (ventas, producción, inventario y mermas) tienen tests de agregación con datos fijos en 2019, para que los datos de la base en la nube no alteren los totales. Producción usa la hora de Lima (un lote del 30/06 a las 23:30 cuenta en junio).
- El dashboard del Trabajador no trae montos (`test_dashboard_por_rol` y `DashboardPage.test`).
- Sin desplazamiento horizontal a 360 px en Reportes ni en Inicio.
- `tests/conftest.py`: las transacciones de prueba se turnan con un candado, porque el dashboard abre varias en paralelo sobre la única conexión de prueba.
