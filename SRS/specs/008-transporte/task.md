# Tareas — Transporte

Checklist derivado de `SRS/specs/008-transporte/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/008-transporte/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Transporte**.
- [ ] Definir/validar el modelo y restricciones de **ProgramacionTransporte**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir registrar transportes con proveedor, tipo de vehículo, placa o código, capacidad y disponibilidad. *(RF-TRA-01 ·...
- [ ] Implementar/validar FR-002: El sistema DEBE validar campos obligatorios y la unicidad de la placa por proveedor. *(RF-TRA-02 · HU-45)*
- [ ] Implementar/validar FR-003: El sistema DEBE permitir registrar transportes solo para proveedores activos con contrato en ejecución. *(RF-TRA-03 · HU-45)*
- [ ] Implementar/validar FR-004: El sistema DEBE listar los transportes con proveedor, tipo, placa, capacidad, disponibilidad y paquetes asignados, con filtros por tipo, ...
- [ ] Implementar/validar FR-005: El sistema DEBE mostrar el detalle de un transporte con sus programaciones. *(RF-TRA-05 · HU-46)*
- [ ] Implementar/validar FR-006: El sistema DEBE listar los proveedores de transporte con el estado de su contrato y la fecha de vencimiento, filtrables por estado del co...
- [ ] Implementar/validar FR-007: El sistema DEBE indicar que un proveedor sin contrato vigente no está disponible para asignaciones y bloquearlas. *(RF-TRA-07 · HU-47)*
- [ ] Implementar/validar FR-008: El sistema DEBE permitir editar los datos y la disponibilidad de un transporte, sin reducir la capacidad por debajo de los cupos asignado...
- [ ] Implementar/validar FR-009: El sistema DEBE permitir inactivar transportes sin programaciones futuras. *(RF-TRA-09 · HU-48)*
- [ ] Implementar/validar FR-010: El sistema DEBE permitir programar transportes para un paquete con fecha y hora de salida, punto de encuentro, fecha de regreso y cupos. ...
- [ ] Implementar/validar FR-011: El sistema DEBE impedir programaciones que se crucen para el mismo transporte o que queden fuera del contrato vigente del proveedor. *(RF...

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/008-transporte/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
