# Tareas — Gestión de usuarios

Checklist derivado de `SRS/specs/002-gestion-usuarios/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [x] Revisar la especificación `SRS/specs/002-gestion-usuarios/spec.md` y sus criterios de aceptación.
- [x] Confirmar dependencias con otros módulos y el orden de implementación.
- [x] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [x] Definir/validar el modelo y restricciones de **Usuario**.
- [x] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [x] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [x] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [x] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [x] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [x] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [x] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [x] Implementar/validar FR-001: El sistema DEBE permitir al Administrador crear usuarios con nombre completo, correo, contraseña y rol como campos obligatorios. *(RF-USR...
- [x] Implementar/validar FR-002: El sistema DEBE validar la unicidad del correo y la política de contraseña antes de crear el usuario. *(RF-USR-02 · HU-09)*
- [x] Implementar/validar FR-003: El sistema DEBE restringir la creación de usuarios a quienes tengan permiso sobre el módulo Usuarios. *(RF-USR-03 · HU-09)*
- [x] Implementar/validar FR-004: El sistema DEBE listar los usuarios con nombre, correo, rol, estado y fecha de creación, paginados. *(RF-USR-04 · HU-10)*
- [x] Implementar/validar FR-005: El sistema DEBE permitir filtrar el listado por nombre, correo y estado. *(RF-USR-05 · HU-10)*
- [x] Implementar/validar FR-006: El sistema DEBE buscar usuarios por id exacto o por coincidencia parcial de nombre o correo y mostrar nombre, correo y estado. *(RF-USR-0...
- [x] Implementar/validar FR-007: El sistema DEBE informar «No se encontraron resultados» cuando la búsqueda no tenga coincidencias. *(RF-USR-07 · HU-11)*
- [x] Implementar/validar FR-008: El sistema DEBE permitir editar el nombre y el rol de un usuario. *(RF-USR-08 · HU-12)*
- [x] Implementar/validar FR-009: El sistema DEBE impedir la modificación del correo de un usuario. *(RF-USR-09 · HU-12)*
- [x] Implementar/validar FR-010: El sistema DEBE mostrar el detalle de un usuario sin exponer su contraseña, solo a usuarios con permiso sobre Usuarios. *(RF-USR-10 · HU-...
- [x] Implementar/validar FR-011: El sistema DEBE mostrar un mensaje de error con la causa cuando no pueda cargar el detalle. *(RF-USR-11 · HU-13)*
- [x] Implementar/validar FR-012: El sistema DEBE permitir cambiar el estado de un usuario entre activo e inactivo con una observación obligatoria de hasta 100 caracteres....
- [x] Implementar/validar los requerimientos funcionales restantes (3 adicionales) según la spec.

## 5. Pruebas

- [x] Probar endpoints con casos felices (Postman/curl).
- [x] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [x] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [x] Registrar resultados en `Pruebas/specs/002-gestion-usuarios/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [x] Actualizar documentación de endpoints/README si aplica.
- [x] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [x] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/002-gestion-usuarios/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/002-gestion-usuarios/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 11 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `bitacora.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `reportes.fetch.js`: `usuarios`.
- [x] `usuarios.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `cambiarEstado`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/usuarios.html` (Administrador): Lista paginada (límite 20) con filtros `q`, `estado` y `rol`; columnas Nombre, Correo, Rol, Estado, Último acceso; modal `#modal-usuarios-crear`; Consultar por ID, Actualizar y Cambiar estado.
- [x] `HTML/Management_Dashboard/auditoria.html` (Administrador): Reporte de usuarios y tabla CRUD de `bitacora`.
- [x] `HTML/Management_Dashboard/perfil.html` (Administrador): Datos de la cuenta propia con `usuarios.obtener` y el `sub` de la sesión.
- [x] `HTML/Management_Dashboard/index.html` (Administrador): Actividad reciente de la bitácora en el resumen.

## B4. Historias de usuario en la interfaz

- [x] HU-09 Crear usuarios: Enlace «Nuevo registro en usuarios» → modal `#modal-usuarios-crear`.
- [x] HU-10 Listar usuarios: Gestión › Usuarios, lista paginada (20 por página).
- [x] HU-11 Buscar usuarios: Filtros `q`, `estado` y `rol` de la lista.
- [x] HU-12 Editar un usuario: Formulario «Actualizar».
- [x] HU-13 Ver el detalle: «Consultar por ID» y acción de fila; Gestión › Perfil para la cuenta propia.
- [x] HU-14 Cambiar el estado: Formulario «Cambiar estado» con observación opcional.
- [x] HU-15 Reporte de usuarios: Gestión › Auditoría, bloque «Reporte de usuarios».
- [x] Apoyo: bitácora de acciones: Gestión › Auditoría (tabla) y Resumen.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] La contraseña inicial se escribe en un campo `type="password"` y nunca se muestra en la lista.
- [x] «Cambiar estado» admite una observación opcional; el resultado se muestra en la región `data-result` del formulario.
- [x] El perfil del administrador lee `sub` desde `core/session.js`; no hay edición del perfil propio en esta pantalla.

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [x] Verificación en vivo con una cuenta de Administrador.

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
