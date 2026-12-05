# Tareas — Proveedores

Checklist derivado de `SRS/specs/006-proveedores/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/006-proveedores/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Proveedor**.
- [ ] Definir/validar el modelo y restricciones de **ServicioProveedor**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir registrar proveedores con nombre, NIT, tipo, RNT opcional, contacto, teléfono, correo, dirección y ciudad. *(RF-...
- [ ] Implementar/validar FR-002: El sistema DEBE validar los campos obligatorios y la unicidad del NIT. *(RF-PRO-02 · HU-36)*
- [ ] Implementar/validar FR-003: El sistema DEBE confirmar el registro con un mensaje. *(RF-PRO-03 · HU-36)*
- [ ] Implementar/validar FR-004: El sistema DEBE listar los proveedores con nombre, tipo, contacto, estado y estado del contrato, con búsqueda por nombre o NIT y filtros ...
- [ ] Implementar/validar FR-005: El sistema DEBE informar cuando no haya proveedores disponibles con los filtros aplicados. *(RF-PRO-05 · HU-37)*
- [ ] Implementar/validar FR-006: El sistema DEBE mostrar el detalle del proveedor con sus servicios, contratos y transportes. *(RF-PRO-06 · HU-37)*
- [ ] Implementar/validar FR-007: El sistema DEBE permitir editar los datos de un proveedor con las validaciones del registro. *(RF-PRO-07 · HU-38)*
- [ ] Implementar/validar FR-008: El sistema DEBE confirmar la actualización con un mensaje. *(RF-PRO-08 · HU-38)*
- [ ] Implementar/validar FR-009: El sistema DEBE permitir cambiar el estado de un proveedor con confirmación. *(RF-PRO-09 · HU-39)*
- [ ] Implementar/validar FR-010: El sistema DEBE impedir inactivar proveedores con servicios en paquetes publicados o transportes programados futuros. *(RF-PRO-10 · HU-39)*
- [ ] Implementar/validar FR-011: El sistema DEBE permitir registrar, editar e inactivar servicios de un proveedor con nombre, tipo, tarifa y unidad. *(RF-PRO-11 · HU-40)*
- [ ] Implementar/validar FR-012: El sistema DEBE ofrecer para los paquetes solo servicios activos de proveedores activos. *(RF-PRO-12 · HU-40)*

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/006-proveedores/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
