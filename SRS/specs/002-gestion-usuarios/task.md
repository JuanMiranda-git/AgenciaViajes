# Tareas — Gestión de usuarios

Checklist derivado de `SRS/specs/002-gestion-usuarios/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/002-gestion-usuarios/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Usuario**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir al Administrador crear usuarios con nombre completo, correo, contraseña y rol como campos obligatorios. *(RF-USR...
- [ ] Implementar/validar FR-002: El sistema DEBE validar la unicidad del correo y la política de contraseña antes de crear el usuario. *(RF-USR-02 · HU-09)*
- [ ] Implementar/validar FR-003: El sistema DEBE restringir la creación de usuarios a quienes tengan permiso sobre el módulo Usuarios. *(RF-USR-03 · HU-09)*
- [ ] Implementar/validar FR-004: El sistema DEBE listar los usuarios con nombre, correo, rol, estado y fecha de creación, paginados. *(RF-USR-04 · HU-10)*
- [ ] Implementar/validar FR-005: El sistema DEBE permitir filtrar el listado por nombre, correo y estado. *(RF-USR-05 · HU-10)*
- [ ] Implementar/validar FR-006: El sistema DEBE buscar usuarios por id exacto o por coincidencia parcial de nombre o correo y mostrar nombre, correo y estado. *(RF-USR-0...
- [ ] Implementar/validar FR-007: El sistema DEBE informar «No se encontraron resultados» cuando la búsqueda no tenga coincidencias. *(RF-USR-07 · HU-11)*
- [ ] Implementar/validar FR-008: El sistema DEBE permitir editar el nombre y el rol de un usuario. *(RF-USR-08 · HU-12)*
- [ ] Implementar/validar FR-009: El sistema DEBE impedir la modificación del correo de un usuario. *(RF-USR-09 · HU-12)*
- [ ] Implementar/validar FR-010: El sistema DEBE mostrar el detalle de un usuario sin exponer su contraseña, solo a usuarios con permiso sobre Usuarios. *(RF-USR-10 · HU-...
- [ ] Implementar/validar FR-011: El sistema DEBE mostrar un mensaje de error con la causa cuando no pueda cargar el detalle. *(RF-USR-11 · HU-13)*
- [ ] Implementar/validar FR-012: El sistema DEBE permitir cambiar el estado de un usuario entre activo e inactivo con una observación obligatoria de hasta 100 caracteres....
- [ ] Implementar/validar los requerimientos funcionales restantes (3 adicionales) según la spec.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/002-gestion-usuarios/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
