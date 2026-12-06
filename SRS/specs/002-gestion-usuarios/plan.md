# Plan de implementación — Gestión de usuarios

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `002-gestion-usuarios`
- **Rama de feature**: `002-gestion-usuarios`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/002-gestion-usuarios/spec.md`

## Resumen

Administra las cuentas del personal de la agencia y de los clientes. El correo es el identificador de acceso y no se puede modificar. Actores: Administrador.

## Historias de usuario

- Historia 1 — Crear usuarios (Prioridad: P1) · HU-09
- Historia 2 — Listar usuarios (Prioridad: P1) · HU-10
- Historia 3 — Buscar usuarios (Prioridad: P2) · HU-11
- Historia 4 — Editar un usuario (Prioridad: P2) · HU-12
- Historia 5 — Ver el detalle de un usuario (Prioridad: P2) · HU-13
- Historia 6 — Cambiar el estado de un usuario (Prioridad: P1) · HU-14
- Historia 7 — Generar el reporte de usuarios (Prioridad: P3) · HU-15

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/002-gestion-usuarios/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Usuario) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

### 3. Implementación del backend (capas)
Implementar siguiendo la arquitectura del proyecto (ruta → controlador → servicio → modelo):
- Rutas: montar endpoints bajo `/api/v1` con el prefijo del recurso y validación de parámetros.
- Controladores: parsear entrada, delegar al servicio y responder con el formato `{ ok, data, meta/error }`.
- Servicios: aplicar reglas de negocio, validaciones y transiciones de estado descritas en la spec.
- Modelos: consultas SQL parametrizadas y manejo de restricciones de integridad.

### 4. Reglas de negocio y seguridad
Aplicar las reglas de negocio propias del módulo (validaciones, unicidad, estados, cálculos) y los controles transversales: autenticación JWT donde corresponda, autorización por permisos/rol, y registro en bitácora para operaciones sensibles.

### 5. Integración y montaje en la aplicación
Registrar las rutas del módulo en `BACKEND/src/config/app.js` siguiendo el patrón existente, verificar el arranque del servidor y la resolución correcta de rutas.

### 6. Pruebas y verificación
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/002-gestion-usuarios/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir al Administrador crear usuarios con nombre completo, correo, contraseña y rol como campos obligatorios. *(RF-USR-01 · HU-09)*
- **FR-002**: El sistema DEBE validar la unicidad del correo y la política de contraseña antes de crear el usuario. *(RF-USR-02 · HU-09)*
- **FR-003**: El sistema DEBE restringir la creación de usuarios a quienes tengan permiso sobre el módulo Usuarios. *(RF-USR-03 · HU-09)*
- **FR-004**: El sistema DEBE listar los usuarios con nombre, correo, rol, estado y fecha de creación, paginados. *(RF-USR-04 · HU-10)*
- **FR-005**: El sistema DEBE permitir filtrar el listado por nombre, correo y estado. *(RF-USR-05 · HU-10)*
- **FR-006**: El sistema DEBE buscar usuarios por id exacto o por coincidencia parcial de nombre o correo y mostrar nombre, correo y estado. *(RF-USR-06 · HU-11)*
- **FR-007**: El sistema DEBE informar «No se encontraron resultados» cuando la búsqueda no tenga coincidencias. *(RF-USR-07 · HU-11)*
- **FR-008**: El sistema DEBE permitir editar el nombre y el rol de un usuario. *(RF-USR-08 · HU-12)*
- **FR-009**: El sistema DEBE impedir la modificación del correo de un usuario. *(RF-USR-09 · HU-12)*
- **FR-010**: El sistema DEBE mostrar el detalle de un usuario sin exponer su contraseña, solo a usuarios con permiso sobre Usuarios. *(RF-USR-10 · HU-13)*
- **FR-011**: El sistema DEBE mostrar un mensaje de error con la causa cuando no pueda cargar el detalle. *(RF-USR-11 · HU-13)*
- **FR-012**: El sistema DEBE permitir cambiar el estado de un usuario entre activo e inactivo con una observación obligatoria de hasta 100 caracteres. *(RF-USR-12 · HU-14)*
- **FR-013**: El sistema DEBE impedir inactivar al único Administrador activo. *(RF-USR-13 · HU-14)*
- **FR-014**: El sistema DEBE mostrar un mensaje de éxito al cambiar el estado. *(RF-USR-14 · HU-14)*
- **FR-015**: El sistema DEBE generar un reporte de usuarios por rol y estado con fecha de creación, último acceso y totales por estado, exportable a CSV y PDF. *(RF-USR-15 · HU-15)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/usuarios` | Crear usuarios | HU-09 |
| GET | `/api/v1/usuarios?page&limit&q&estado&rol` | Listar usuarios | HU-10 |
| GET | `/api/v1/usuarios?q` | Buscar usuarios | HU-11 |
| PUT | `/api/v1/usuarios/:id` | Editar un usuario | HU-12 |
| GET | `/api/v1/usuarios/:id` | Ver el detalle de un usuario | HU-13 |
| PATCH | `/api/v1/usuarios/:id/estado` | Cambiar el estado de un usuario | HU-14 |
| GET | `/api/v1/reportes/usuarios?rol&estado&formato` | Generar el reporte de usuarios | HU-15 |

## Criterios de éxito

- **SC-001**: El Administrador encuentra cualquier usuario en menos de 10 segundos con la búsqueda.
- **SC-002**: El 100 % de los usuarios inactivos o bloqueados es rechazado al iniciar sesión.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `e0ee000` | feat(002): gestion de usuarios - bcrypt, immutable email, last-admin guard, reports |
| `4f95b7b` | feat(002-gestion-usuarios): gestion de usuarios |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Gestión de cuentas internas (crear, editar, activar o inactivar), consulta de la bitácora y del reporte de usuarios, y el perfil del administrador.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/usuarios.html` | Administrador | `pages/mgmt-usuarios.page.js` + `core/bind.js` | Lista paginada (límite 20) con filtros `q`, `estado` y `rol`; columnas Nombre, Correo, Rol, Estado, Último acceso; modal `#modal-usuarios-crear`; Consultar por ID, Actualizar y Cambiar estado |
| `HTML/Management_Dashboard/auditoria.html` | Administrador | `pages/mgmt-auditoria.page.js` | Reporte de usuarios y tabla CRUD de `bitacora` |
| `HTML/Management_Dashboard/perfil.html` | Administrador | `pages/mgmt-perfil.page.js` | Datos de la cuenta propia con `usuarios.obtener` y el `sub` de la sesión |
| `HTML/Management_Dashboard/index.html` | Administrador | `pages/mgmt-index.page.js` | Actividad reciente de la bitácora en el resumen |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-09 Crear usuarios | Enlace «Nuevo registro en usuarios» → modal `#modal-usuarios-crear` | `usuarios.crear` |
| HU-10 Listar usuarios | Gestión › Usuarios, lista paginada (20 por página) | `usuarios.listar` |
| HU-11 Buscar usuarios | Filtros `q`, `estado` y `rol` de la lista | `usuarios.listar` |
| HU-12 Editar un usuario | Formulario «Actualizar» | `usuarios.actualizar` |
| HU-13 Ver el detalle | «Consultar por ID» y acción de fila; Gestión › Perfil para la cuenta propia | `usuarios.obtener` |
| HU-14 Cambiar el estado | Formulario «Cambiar estado» con observación opcional | `usuarios.cambiarEstado` |
| HU-15 Reporte de usuarios | Gestión › Auditoría, bloque «Reporte de usuarios» | `reportes.usuarios` |
| Apoyo: bitácora de acciones | Gestión › Auditoría (tabla) y Resumen | `bitacora.*` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (11 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `reportes.usuarios` | GET | `/api/v1/reportes/usuarios` | usuarios:ver | `reportes.fetch.js#usuarios` | `Management_Dashboard/auditoria.html` |
| `usuarios.crear` | POST | `/api/v1/usuarios` | usuarios:crear | `usuarios.fetch.js#crear` | `Management_Dashboard/usuarios.html` |
| `usuarios.listar` | GET | `/api/v1/usuarios` | usuarios:ver | `usuarios.fetch.js#listar` | `Management_Dashboard/usuarios.html` |
| `usuarios.obtener` | GET | `/api/v1/usuarios/:id` | usuarios:ver | `usuarios.fetch.js#obtener` | `Management_Dashboard/perfil.html`, `Management_Dashboard/usuarios.html` |
| `usuarios.actualizar` | PUT | `/api/v1/usuarios/:id` | usuarios:editar | `usuarios.fetch.js#actualizar` | `Management_Dashboard/usuarios.html` |
| `usuarios.cambiarEstado` | PATCH | `/api/v1/usuarios/:id/estado` | usuarios:cambiar_estado | `usuarios.fetch.js#cambiarEstado` | `Management_Dashboard/usuarios.html` |
| `bitacora.crear` | POST | `/api/v1/bitacora` | PUBLIC* | `bitacora.fetch.js#crear` | `Management_Dashboard/auditoria.html` |
| `bitacora.listar` | GET | `/api/v1/bitacora` | PUBLIC* | `bitacora.fetch.js#listar` | `Management_Dashboard/auditoria.html`, `Management_Dashboard/index.html` |
| `bitacora.obtener` | GET | `/api/v1/bitacora/:id` | PUBLIC* | `bitacora.fetch.js#obtener` | `Management_Dashboard/auditoria.html` |
| `bitacora.actualizar` | PUT | `/api/v1/bitacora/:id` | PUBLIC* | `bitacora.fetch.js#actualizar` | `Management_Dashboard/auditoria.html` |
| `bitacora.eliminar` | DELETE | `/api/v1/bitacora/:id` | PUBLIC* | `bitacora.fetch.js#eliminar` | `Management_Dashboard/auditoria.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`bitacora.fetch.js`, `reportes.fetch.js`, `usuarios.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/usuarios.html`, `HTML/Management_Dashboard/auditoria.html`, `HTML/Management_Dashboard/perfil.html`, `HTML/Management_Dashboard/index.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

### 4. Enlace de datos
Listas declarativas `section.o-crud[data-list="recurso.función"]` con `data-autoload`, `data-paginated` y filtros `form.m-filtros`; acciones `form[data-action]` con `data-params`, `data-refresh` y `data-result`. `core/bind.js` las conecta; el controlador de página solo agrega lo específico.

### 5. Acceso y sesión
Guarda de rol al cargar la página (`guard-*.page.js`, `requireRole`). El token viaja en `Authorization: Bearer`; ante un 401 se cierra la sesión y se vuelve a `login.html?motivo=sesion-expirada`. Los permisos finos los aplica el backend (403).

### 6. Estilos
Solo clases existentes de las capas `CSS/01_atoms`, `02_molecules` y `03_organisms`, con los tokens de `a01-root.css` (diseño Quiet Luxury, `FRONTEND/docs/design.md`). JavaScript no asigna clases ni estilos: solo texto, `data-*` y `aria-*`.

### 7. Pruebas y verificación
`node tools/verify-coverage.mjs` (191/191), recorrido manual con `FRONTEND/docs/qa-checklist.md`, estados vacío/error/cargando, anchos de 320 a 1440 px sin desbordamiento, y `sloplint` sin FAIL.

### 8. Documentación y cierre
Actualizar `FRONTEND/docs/endpoint-coverage.md`, `api-contract-notes.md` (hallazgos), el `README.md` de la raíz, `PROJECT_GUIDE.md` y este plan.

## B.6 Reglas de interfaz

- Cada región de datos expone su estado en `data-state`; los mensajes de error vienen del backend y se muestran sin inventar texto.
- Las acciones destructivas exigen la casilla `_confirmar`.
- La contraseña inicial se escribe en un campo `type="password"` y nunca se muestra en la lista.
- «Cambiar estado» admite una observación opcional; el resultado se muestra en la región `data-result` del formulario.
- El perfil del administrador lee `sub` desde `core/session.js`; no hay edición del perfil propio en esta pantalla.

## B.7 Limitaciones y pendientes

- El router genérico `/bitacora` responde sin token (G4).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 11 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
