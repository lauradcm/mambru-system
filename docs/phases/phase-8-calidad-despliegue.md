# Fase 8 · Calidad, despliegue y cierre

**Objetivo:** verificar los 14 RNF con evidencia para el capítulo 6 de la tesis, desplegar en producción y dejar respaldos funcionando.

**Depende de:** fases 1 a 7. **RNF:** todos (01 a 14).
**Fuera:** nuevas funcionalidades.

## Tareas
- [ ] **8.1 E2E de flujos críticos (2–3 h).** Playwright: login por rol, pedido manual de punta a punta (crear → confirmar → alistar → entregar → pagar), recepción de compra, lote completo.
- [ ] **8.2 Prueba de carga (2 h).** Locust con 10 usuarios concurrentes sobre confirmar pedido, consultar stock y registrar entrega; guardar el informe (percentil 95 < 3 s, RNF-05).
- [ ] **8.3 Auditoría de seguridad (2 h).** Script que recorre todos los endpoints con token de Trabajador y verifica 403 donde corresponde; revisión de RLS con el asesor de Supabase (Security Advisor) sin alertas críticas; ningún secreto en el historial de Git.
- [ ] **8.4 Responsivo y accesibilidad (2 h).** Revisión a 360, 768 y 1366 px; Lighthouse de accesibilidad ≥ 90 en login, dashboard y tablero.
- [ ] **8.5 Prueba de usabilidad (1–2 h de preparación).** Guion de 5 tareas y cuestionario SUS para al menos 3 usuarios de MIKLAM; plantilla de resultados en `docs/qa/usabilidad.md` (RNF-11).
- [ ] **8.6 Producción (2–3 h).** Proyecto Supabase en la nube (`supabase link` + `supabase db push`), `registro_auto_activo = false`, confirmación de correo desactivada, URLs de redirección de Auth. Dockerfile del backend, Nginx con TLS en el VPS, build del frontend, variables de entorno de producción.
- [ ] **8.7 Respaldos (1–2 h).** `pg_dump` diario por cron hacia almacenamiento externo con retención de 7 días, y una restauración de prueba documentada (RNF-13).
- [ ] **8.8 Evidencias para la tesis (1–2 h).** `docs/qa/matriz-rnf.md`: por cada RNF, la prueba ejecutada, el resultado y la evidencia (captura, informe o enlace al test).

## Criterios de aceptación
1. Los E2E pasan en la CI.
2. Informe de carga con percentil 95 menor a 3 s.
3. Ningún endpoint de Administrador responde 2xx a un Trabajador.
4. La app en producción funciona con HTTPS y el webhook de Meta apunta a ella.
5. Existe al menos un respaldo restaurado con éxito.
6. `docs/qa/matriz-rnf.md` cubre los 14 RNF.
