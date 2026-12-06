# Plan de implementación — Roles y permisos

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `001-roles-permisos`
- **Rama de feature**: `001-roles-permisos`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/001-roles-permisos/spec.md`

## Resumen

Define los roles del sistema y los módulos a los que cada rol tiene acceso. Es la base del control de acceso de todas las demás características. Actores: Administrador.

## Historias de usuario

- Historia 1 — Crear un rol (Prioridad: P1) · HU-01
- Historia 2 — Editar un rol (Prioridad: P1) · HU-02
- Historia 3 — Listar y filtrar roles (Prioridad: P2) · HU-03
- Historia 4 — Cambiar el estado de un rol (Prioridad: P1) · HU-04
- Historia 5 — Ver el detalle de un rol (Prioridad: P2) · HU-05
- Historia 6 — Asignar módulos a un rol (Prioridad: P1) · HU-06
- Historia 7 — Ver los módulos asociados a un rol (Prioridad: P2) · HU-07
- Historia 8 — Retirar un módulo de un rol (Prioridad: P2) · HU-08

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/001-roles-permisos/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Rol, Modulo, Permiso) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/001-roles-permisos/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir al Administrador crear roles con nombre (obligatorio, máximo 80 caracteres), descripción (máximo 250) y estado. *(RF-ROL-01 · HU-01)*
- **FR-002**: El sistema DEBE rechazar nombres de rol duplicados sin distinguir mayúsculas ni espacios extremos. *(RF-ROL-02 · HU-01)*
- **FR-003**: El sistema DEBE solicitar confirmación antes de crear el rol. *(RF-ROL-03 · HU-01)*
- **FR-004**: El sistema DEBE permitir editar nombre, descripción y estado de un rol, solicitando confirmación. *(RF-ROL-04 · HU-02)*
- **FR-005**: El sistema DEBE impedir cambiar el nombre de un rol por uno ya registrado o renombrar un rol base. *(RF-ROL-05 · HU-02)*
- **FR-006**: El sistema DEBE listar los roles con nombre, descripción, número de usuarios asignados y estado, con paginación y filtro por nombre y estado. *(RF-ROL-06 · HU-03)*
- **FR-007**: El sistema DEBE restringir el listado de roles a usuarios con permiso sobre el módulo Roles. *(RF-ROL-07 · HU-03)*
- **FR-008**: El sistema DEBE permitir cambiar el estado de un rol entre activo e inactivo solo después de la confirmación del usuario. *(RF-ROL-08 · HU-04)*
- **FR-009**: El sistema DEBE rechazar la inactivación de un rol con usuarios activos o de un rol base. *(RF-ROL-09 · HU-04)*
- **FR-010**: El sistema DEBE mostrar el detalle de un rol con fecha de creación, módulos y permisos asociados y usuarios asignados. *(RF-ROL-10 · HU-05)*
- **FR-011**: El sistema DEBE mostrar un mensaje de error claro cuando el detalle no se pueda cargar. *(RF-ROL-11 · HU-05)*
- **FR-012**: El sistema DEBE permitir asignar a un rol uno o más módulos con permisos de ver, crear, editar y cambiar estado. *(RF-ROL-12 · HU-06)*
- **FR-013**: El sistema DEBE impedir asignaciones duplicadas de un mismo módulo a un rol. *(RF-ROL-13 · HU-06)*
- **FR-014**: El sistema DEBE aplicar los permisos asignados en el menú y en la autorización de la API. *(RF-ROL-14 · HU-06)*
- **FR-015**: El sistema DEBE listar los módulos asociados a un rol con sus permisos y estado. *(RF-ROL-15 · HU-07)*
- **FR-016**: El sistema DEBE permitir regresar desde la vista de módulos al detalle del rol o al listado de roles. *(RF-ROL-16 · HU-07)*
- **FR-017**: El sistema DEBE permitir retirar un módulo de un rol desde el detalle del rol, previa confirmación. *(RF-ROL-17 · HU-08)*
- **FR-018**: El sistema DEBE impedir retirar el último módulo de un rol activo y los módulos Roles y Usuarios del rol Administrador. *(RF-ROL-18 · HU-08)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/roles` | Crear un rol | HU-01 |
| PUT | `/api/v1/roles/:id` | Editar un rol | HU-02 |
| GET | `/api/v1/roles?page&limit&q&estado` | Listar y filtrar roles | HU-03 |
| PATCH | `/api/v1/roles/:id/estado` | Cambiar el estado de un rol | HU-04 |
| GET | `/api/v1/roles/:id` | Ver el detalle de un rol | HU-05 |
| POST | `/api/v1/roles/:id/modulos` | Asignar módulos a un rol | HU-06 |
| GET | `/api/v1/roles/:id/modulos` | Ver los módulos asociados a un rol | HU-07 |
| DELETE | `/api/v1/roles/:id/modulos/:idModulo` | Retirar un módulo de un rol | HU-08 |

## Criterios de éxito

- **SC-001**: El Administrador crea un rol y le asigna sus módulos en menos de 2 minutos.
- **SC-002**: El 100 % de las peticiones a módulos no asignados responde 403.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `f297379` | feat(001): roles y permisos - complete endpoints with business logic, RBAC, and sub-resources |
| `4f4f737` | feat(001-roles-permisos): roles y permisos |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Administración de roles, del catálogo de módulos y de los permisos desde el panel de gestión. Solo el rol **Administrador** entra a esta pantalla.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/roles-permisos.html` | Administrador | `pages/mgmt-roles-permisos.page.js` + `core/bind.js` | Lista paginada de roles con filtros `q` y `estado`; modal `#modal-roles-crear`; formularios Consultar por ID, Actualizar, Cambiar estado, Asignar un módulo, Módulos asignados al rol y Retirar un módulo; tablas CRUD de `modulos` y `permisos` |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-01 Crear un rol | Enlace «Nuevo registro en roles» → modal `#modal-roles-crear` | `roles.crear` |
| HU-02 Editar un rol | Formulario «Actualizar» (también desde la acción de fila) | `roles.actualizar` |
| HU-03 Listar y filtrar roles | Lista `section.o-crud[data-list="roles.listar"]`, filtros `q` y `estado`, paginación | `roles.listar` |
| HU-04 Cambiar el estado | Formulario «Cambiar estado» (id y estado) | `roles.cambiarEstado` |
| HU-05 Ver el detalle | «Consultar por ID» y acción de fila «Ver» | `roles.obtener` |
| HU-06 Asignar módulos | Formulario «Asignar un módulo» | `roles.asignarModulo`, `modulos.listar` |
| HU-07 Ver módulos del rol | Lista «Módulos asignados al rol» (filtro `id`) | `roles.listarModulos` |
| HU-08 Retirar un módulo | Formulario «Retirar un módulo» con casilla de confirmación | `roles.retirarModulo` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (18 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `roles.crear` | POST | `/api/v1/roles` | roles:crear | `roles.fetch.js#crear` | `Management_Dashboard/roles-permisos.html` |
| `roles.listar` | GET | `/api/v1/roles` | roles:ver | `roles.fetch.js#listar` | `Management_Dashboard/roles-permisos.html` |
| `roles.obtener` | GET | `/api/v1/roles/:id` | roles:ver | `roles.fetch.js#obtener` | `Management_Dashboard/roles-permisos.html` |
| `roles.actualizar` | PUT | `/api/v1/roles/:id` | roles:editar | `roles.fetch.js#actualizar` | `Management_Dashboard/roles-permisos.html` |
| `roles.cambiarEstado` | PATCH | `/api/v1/roles/:id/estado` | roles:cambiar_estado | `roles.fetch.js#cambiarEstado` | `Management_Dashboard/roles-permisos.html` |
| `roles.asignarModulo` | POST | `/api/v1/roles/:id/modulos` | roles:editar | `roles.fetch.js#asignarModulo` | `Management_Dashboard/roles-permisos.html` |
| `roles.listarModulos` | GET | `/api/v1/roles/:id/modulos` | roles:ver | `roles.fetch.js#listarModulos` | `Management_Dashboard/roles-permisos.html` |
| `roles.retirarModulo` | DELETE | `/api/v1/roles/:id/modulos/:idModulo` | roles:editar | `roles.fetch.js#retirarModulo` | `Management_Dashboard/roles-permisos.html` |
| `modulos.crear` | POST | `/api/v1/modulos` | PUBLIC* | `modulos.fetch.js#crear` | `Management_Dashboard/roles-permisos.html` |
| `modulos.listar` | GET | `/api/v1/modulos` | PUBLIC* | `modulos.fetch.js#listar` | `Management_Dashboard/roles-permisos.html` |
| `modulos.obtener` | GET | `/api/v1/modulos/:id` | PUBLIC* | `modulos.fetch.js#obtener` | `Management_Dashboard/roles-permisos.html` |
| `modulos.actualizar` | PUT | `/api/v1/modulos/:id` | PUBLIC* | `modulos.fetch.js#actualizar` | `Management_Dashboard/roles-permisos.html` |
| `modulos.eliminar` | DELETE | `/api/v1/modulos/:id` | PUBLIC* | `modulos.fetch.js#eliminar` | `Management_Dashboard/roles-permisos.html` |
| `permisos.crear` | POST | `/api/v1/permisos` | PUBLIC* | `permisos.fetch.js#crear` | `Management_Dashboard/roles-permisos.html` |
| `permisos.listar` | GET | `/api/v1/permisos` | PUBLIC* | `permisos.fetch.js#listar` | `Management_Dashboard/roles-permisos.html` |
| `permisos.obtener` | GET | `/api/v1/permisos/:id` | PUBLIC* | `permisos.fetch.js#obtener` | `Management_Dashboard/roles-permisos.html` |
| `permisos.actualizar` | PUT | `/api/v1/permisos/:id` | PUBLIC* | `permisos.fetch.js#actualizar` | `Management_Dashboard/roles-permisos.html` |
| `permisos.eliminar` | DELETE | `/api/v1/permisos/:id` | PUBLIC* | `permisos.fetch.js#eliminar` | `Management_Dashboard/roles-permisos.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`modulos.fetch.js`, `permisos.fetch.js`, `roles.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/roles-permisos.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- Retirar un módulo y eliminar un módulo o permiso exigen marcar la casilla `_confirmar` antes de enviar.
- La interfaz no oculta botones según permisos: si el usuario no tiene el permiso, el backend responde 403 y la vista muestra el mensaje del servidor.
- Tras crear, actualizar o cambiar estado, `data-refresh` vuelve a cargar la lista de roles.

## B.7 Limitaciones y pendientes

- Los routers genéricos `/modulos` y `/permisos` responden sin token (hallazgo G4 en `FRONTEND/docs/api-contract-notes.md`); la interfaz no cambia ese comportamiento.
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 18 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
