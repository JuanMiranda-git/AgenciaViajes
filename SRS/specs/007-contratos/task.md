# Tareas — Contratos con proveedores

Checklist derivado de `SRS/specs/007-contratos/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/007-contratos/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Contrato**.
- [ ] Definir/validar el modelo y restricciones de **Otrosi**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir registrar contratos con proveedor, fecha de inicio, fecha de fin, condiciones, valor pactado opcional y document...
- [ ] Implementar/validar FR-002: El sistema DEBE validar campos obligatorios y que la fecha de fin sea posterior a la de inicio. *(RF-CON-02 · HU-41)*
- [ ] Implementar/validar FR-003: El sistema DEBE impedir contratos superpuestos en el tiempo para el mismo proveedor. *(RF-CON-03 · HU-41)*
- [ ] Implementar/validar FR-004: El sistema DEBE listar los contratos con proveedor, fechas y estado calculado, con filtros por proveedor, rango de fechas y estado. *(RF-...
- [ ] Implementar/validar FR-005: El sistema DEBE informar cuando no haya contratos que cumplan el filtro. *(RF-CON-05 · HU-42)*
- [ ] Implementar/validar FR-006: El sistema DEBE permitir editar las condiciones de un contrato y registrar otrosíes numerados con fecha, descripción, nueva fecha de fin ...
- [ ] Implementar/validar FR-007: El sistema DEBE recalcular la vigencia del contrato con el último otrosí. *(RF-CON-07 · HU-43)*
- [ ] Implementar/validar FR-008: El sistema DEBE impedir otrosíes sobre contratos finalizados. *(RF-CON-08 · HU-43)*
- [ ] Implementar/validar FR-009: El sistema DEBE alertar diariamente los contratos que vencen en los próximos 30 días y los vencidos con servicios en uso. *(RF-CON-09 · H...

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/007-contratos/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
