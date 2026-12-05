# Tareas — Roles y permisos

Checklist derivado de `SRS/specs/001-roles-permisos/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/001-roles-permisos/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Rol**.
- [ ] Definir/validar el modelo y restricciones de **Modulo**.
- [ ] Definir/validar el modelo y restricciones de **Permiso**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir al Administrador crear roles con nombre (obligatorio, máximo 80 caracteres), descripción (máximo 250) y estado. ...
- [ ] Implementar/validar FR-002: El sistema DEBE rechazar nombres de rol duplicados sin distinguir mayúsculas ni espacios extremos. *(RF-ROL-02 · HU-01)*
- [ ] Implementar/validar FR-003: El sistema DEBE solicitar confirmación antes de crear el rol. *(RF-ROL-03 · HU-01)*
- [ ] Implementar/validar FR-004: El sistema DEBE permitir editar nombre, descripción y estado de un rol, solicitando confirmación. *(RF-ROL-04 · HU-02)*
- [ ] Implementar/validar FR-005: El sistema DEBE impedir cambiar el nombre de un rol por uno ya registrado o renombrar un rol base. *(RF-ROL-05 · HU-02)*
- [ ] Implementar/validar FR-006: El sistema DEBE listar los roles con nombre, descripción, número de usuarios asignados y estado, con paginación y filtro por nombre y est...
- [ ] Implementar/validar FR-007: El sistema DEBE restringir el listado de roles a usuarios con permiso sobre el módulo Roles. *(RF-ROL-07 · HU-03)*
- [ ] Implementar/validar FR-008: El sistema DEBE permitir cambiar el estado de un rol entre activo e inactivo solo después de la confirmación del usuario. *(RF-ROL-08 · H...
- [ ] Implementar/validar FR-009: El sistema DEBE rechazar la inactivación de un rol con usuarios activos o de un rol base. *(RF-ROL-09 · HU-04)*
- [ ] Implementar/validar FR-010: El sistema DEBE mostrar el detalle de un rol con fecha de creación, módulos y permisos asociados y usuarios asignados. *(RF-ROL-10 · HU-05)*
- [ ] Implementar/validar FR-011: El sistema DEBE mostrar un mensaje de error claro cuando el detalle no se pueda cargar. *(RF-ROL-11 · HU-05)*
- [ ] Implementar/validar FR-012: El sistema DEBE permitir asignar a un rol uno o más módulos con permisos de ver, crear, editar y cambiar estado. *(RF-ROL-12 · HU-06)*
- [ ] Implementar/validar los requerimientos funcionales restantes (6 adicionales) según la spec.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/001-roles-permisos/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
