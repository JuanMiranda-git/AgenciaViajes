# Tareas — Medición del desempeño

Checklist derivado de `SRS/specs/013-desempeno/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/013-desempeno/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Encuesta**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE invitar a una encuesta de satisfacción a los clientes de reservas finalizadas, con calificaciones de 1 a 5 por aspecto y ...
- [ ] Implementar/validar FR-002: El sistema DEBE permitir responder de forma anónima o identificada, una sola vez por reserva. *(RF-DES-02 · HU-69)*
- [ ] Implementar/validar FR-003: El sistema DEBE proteger la confidencialidad de la retroalimentación mostrando los datos del cliente solo cuando no es anónima. *(RF-DES-...
- [ ] Implementar/validar FR-004: El sistema DEBE mostrar el promedio de calificaciones por aspecto, paquete y proveedor y su evolución mensual en gráficos. *(RF-DES-04 · ...
- [ ] Implementar/validar FR-005: El sistema DEBE permitir categorizar los comentarios y filtrarlos por categoría. *(RF-DES-05 · HU-70)*
- [ ] Implementar/validar FR-006: El sistema DEBE resaltar como área de mejora los aspectos con promedio inferior a 3. *(RF-DES-06 · HU-70)*
- [ ] Implementar/validar FR-007: El sistema DEBE generar informes personalizados por periodo y paquetes con métricas seleccionables (reservas, ocupación, ingresos, califi...
- [ ] Implementar/validar FR-008: El sistema DEBE exportar los informes a PDF y Excel. *(RF-DES-08 · HU-71)*
- [ ] Implementar/validar FR-009: El sistema DEBE enviar los informes por correo a los destinatarios indicados. *(RF-DES-09 · HU-71)*
- [ ] Implementar/validar FR-010: El sistema DEBE generar reportes diarios y semanales de reservas confirmadas, ingresos y cancelaciones. *(RF-DES-10 · HU-72)*
- [ ] Implementar/validar FR-011: El sistema DEBE generar el reporte de uso por proveedor (reservas y pasajeros) en un periodo. *(RF-DES-11 · HU-72)*
- [ ] Implementar/validar FR-012: El sistema DEBE exportar los reportes a PDF, Excel y CSV. *(RF-DES-12 · HU-72)*
- [ ] Implementar/validar los requerimientos funcionales restantes (2 adicionales) según la spec.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/013-desempeno/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
