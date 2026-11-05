# Fase 7 · Reportes, planificación y dashboard

**Objetivo:** importar el histórico de ventas, generar y exportar reportes con comparación de periodos, estimar la demanda y conectar los dashboards de ambos roles a datos reales.

**Depende de:** fases 3, 4 y 5. **Casos de uso:** CUS-30 a CUS-33 (y CUS-19 en el dashboard). **RNF:** 02, 05.
**Reglas:** BR-030, BR-031.
**Fuera:** modelos de pronóstico avanzados.

## Archivos
`backend/app/features/{reportes, dashboard}/`, `frontend/src/features/{reportes, dashboard}/`, migración `0008_reportes.sql` solo si hacen falta vistas o índices.

## Tareas
- [ ] **7.1 Importar histórico (2–3 h).** `POST /ventas/importar` con openpyxl y csv: columnas esperadas (fecha, código de producto, cantidad, precio, cliente opcional), validación de todas las filas antes de insertar (BR-030), inserción por lotes con fuente `HISTORICO`. Plantilla descargable desde la interfaz.
- [ ] **7.2 Reportes en API (2–3 h).** `GET /reportes/{tipo}` para inventario, producción, ventas y mermas, con consultas de agregación y comparación de periodos.
- [ ] **7.3 Exportación (2 h).** `GET /reportes/{tipo}/exportar` a Excel (openpyxl) y PDF (fpdf2) con el logo y los colores de la marca.
- [ ] **7.4 Estimación de demanda (2 h).** `GET /demanda/{producto_id}` con promedio móvil de 3 meses (BR-031) y meta mensual.
- [ ] **7.5 Pantallas de reportes y demanda (2–3 h).** Tarjetas de tipo de reporte, filtros, gráfico comparativo, tabla, botones de exportar; importación con arrastrar y soltar y lista de filas inválidas; gráfico de demanda (real, estimada punteada, meta).
- [ ] **7.6 Dashboards reales (2–3 h).** `GET /dashboard` según rol. Administrador: ventas del mes, pedidos de hoy, comandas pendientes, materiales bajo mínimo, ingresos mensuales (barras como el Figma), producción vs. meta, pedidos recientes, alertas. Trabajador: tareas del día y entregas de hoy. Entrada escalonada y conteo de KPI con Motion.

## Criterios de aceptación
1. Un archivo con una fila inválida no importa nada y muestra el número y motivo de la fila.
2. El reporte de ventas compara correctamente dos periodos elegidos.
3. La estimación de un producto con ventas 100, 120 y 140 en los últimos 3 meses es 120.
4. El Trabajador recibe 403 en todos los endpoints de reportes y demanda.
5. Los dashboards cargan en menos de 3 s con un año de datos de ejemplo.

## Tests mínimos
Importación válida e inválida, agregaciones de cada reporte con datos fijos, promedio móvil, permisos.
