# Tareas — Roles y permisos

Checklist derivado de `SRS/specs/001-roles-permisos/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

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

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/001-roles-permisos/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/001-roles-permisos/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 18 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `modulos.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `permisos.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `roles.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `cambiarEstado`, `asignarModulo`, `listarModulos`, `retirarModulo`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/roles-permisos.html` (Administrador): Lista paginada de roles con filtros `q` y `estado`; modal `#modal-roles-crear`; formularios Consultar por ID, Actualizar, Cambiar estado, Asignar un módulo, Módulos asignados al rol y Retirar un módulo; tablas CRUD de `modulos` y `permisos`.

## B4. Historias de usuario en la interfaz

- [x] HU-01 Crear un rol: Enlace «Nuevo registro en roles» → modal `#modal-roles-crear`.
- [x] HU-02 Editar un rol: Formulario «Actualizar» (también desde la acción de fila).
- [x] HU-03 Listar y filtrar roles: Lista `section.o-crud[data-list="roles.listar"]`, filtros `q` y `estado`, paginación.
- [x] HU-04 Cambiar el estado: Formulario «Cambiar estado» (id y estado).
- [x] HU-05 Ver el detalle: «Consultar por ID» y acción de fila «Ver».
- [x] HU-06 Asignar módulos: Formulario «Asignar un módulo».
- [x] HU-07 Ver módulos del rol: Lista «Módulos asignados al rol» (filtro `id`).
- [x] HU-08 Retirar un módulo: Formulario «Retirar un módulo» con casilla de confirmación.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] Retirar un módulo y eliminar un módulo o permiso exigen marcar la casilla `_confirmar` antes de enviar.
- [x] La interfaz no oculta botones según permisos: si el usuario no tiene el permiso, el backend responde 403 y la vista muestra el mensaje del servidor.
- [x] Tras crear, actualizar o cambiar estado, `data-refresh` vuelve a cargar la lista de roles.

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [ ] Verificación en vivo con una cuenta de Administrador.

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
