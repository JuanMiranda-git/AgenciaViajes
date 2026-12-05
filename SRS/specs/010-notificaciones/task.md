# Tareas — Confirmaciones y notificaciones automáticas

Checklist derivado de `SRS/specs/010-notificaciones/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/010-notificaciones/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **PlantillaNotificacion**.
- [ ] Definir/validar el modelo y restricciones de **EnvioNotificacion**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir activar y desactivar las notificaciones automáticas de forma global y por tipo (confirmación, recordatorio, camb...
- [ ] Implementar/validar FR-002: El sistema DEBE permitir editar el asunto y el cuerpo de cada plantilla con variables permitidas y validar las variables al guardar. *(RF...
- [ ] Implementar/validar FR-003: El sistema DEBE enviar automáticamente al cliente, al confirmarse una reserva, un correo con el resumen, el voucher en PDF y los próximos...
- [ ] Implementar/validar FR-004: El sistema DEBE reintentar hasta 3 veces los envíos fallidos y registrar el resultado. *(RF-NOT-04 · HU-56)*
- [ ] Implementar/validar FR-005: El sistema DEBE enviar un recordatorio 48 horas antes de la salida con itinerario, documentación requerida y contacto de emergencia. *(RF...
- [ ] Implementar/validar FR-006: El sistema DEBE enviar un aviso inmediato al cliente cuando su reserva se modifique o cancele. *(RF-NOT-06 · HU-57)*
- [ ] Implementar/validar FR-007: El sistema DEBE registrar cada envío con fecha, tipo, destinatario, reserva, estado y error, y mostrarlo con filtros. *(RF-NOT-07 · HU-58)*
- [ ] Implementar/validar FR-008: El sistema DEBE permitir reenviar las notificaciones fallidas. *(RF-NOT-08 · HU-58)*

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/010-notificaciones/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
