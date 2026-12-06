# Plan de implementación — Transporte

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `008-transporte`
- **Rama de feature**: `008-transporte`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/008-transporte/spec.md`

## Resumen

Gestiona los medios de transporte de los proveedores (tipo de vehículo, capacidad, disponibilidad) y su programación para los paquetes, validando que el proveedor esté activo y con contrato vigente. Actores: Administrador.

## Historias de usuario

- Historia 1 — Registrar un transporte (Prioridad: P1) · HU-45
- Historia 2 — Consultar transportes (Prioridad: P1) · HU-46
- Historia 3 — Validar el contrato de los proveedores de transporte (Prioridad: P1) · HU-47
- Historia 4 — Actualizar o inactivar un transporte (Prioridad: P2) · HU-48
- Historia 5 — Programar el transporte de un paquete (Prioridad: P1) · HU-49

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/008-transporte/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Transporte, ProgramacionTransporte) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/008-transporte/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir registrar transportes con proveedor, tipo de vehículo, placa o código, capacidad y disponibilidad. *(RF-TRA-01 · HU-45)*
- **FR-002**: El sistema DEBE validar campos obligatorios y la unicidad de la placa por proveedor. *(RF-TRA-02 · HU-45)*
- **FR-003**: El sistema DEBE permitir registrar transportes solo para proveedores activos con contrato en ejecución. *(RF-TRA-03 · HU-45)*
- **FR-004**: El sistema DEBE listar los transportes con proveedor, tipo, placa, capacidad, disponibilidad y paquetes asignados, con filtros por tipo, disponibilidad, proveedor y paquete. *(RF-TRA-04 · HU-46)*
- **FR-005**: El sistema DEBE mostrar el detalle de un transporte con sus programaciones. *(RF-TRA-05 · HU-46)*
- **FR-006**: El sistema DEBE listar los proveedores de transporte con el estado de su contrato y la fecha de vencimiento, filtrables por estado del contrato. *(RF-TRA-06 · HU-47)*
- **FR-007**: El sistema DEBE indicar que un proveedor sin contrato vigente no está disponible para asignaciones y bloquearlas. *(RF-TRA-07 · HU-47)*
- **FR-008**: El sistema DEBE permitir editar los datos y la disponibilidad de un transporte, sin reducir la capacidad por debajo de los cupos asignados. *(RF-TRA-08 · HU-48)*
- **FR-009**: El sistema DEBE permitir inactivar transportes sin programaciones futuras. *(RF-TRA-09 · HU-48)*
- **FR-010**: El sistema DEBE permitir programar transportes para un paquete con fecha y hora de salida, punto de encuentro, fecha de regreso y cupos. *(RF-TRA-10 · HU-49)*
- **FR-011**: El sistema DEBE impedir programaciones que se crucen para el mismo transporte o que queden fuera del contrato vigente del proveedor. *(RF-TRA-11 · HU-49)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/transportes` | Registrar un transporte | HU-45 |
| GET | `/api/v1/transportes?page&limit&tipo&disponibilidad&proveedor&paquete` | Consultar transportes | HU-46 |
| GET | `/api/v1/transportes/:id` | Consultar detalle (transportes) | HU-46 |
| GET | `/api/v1/proveedores?tipo=transporte&contrato=vigente | no_vigente` | Validar el contrato de los proveedores de transporte |
| PUT | `/api/v1/transportes/:id` | Actualizar o inactivar un transporte | HU-48 |
| DELETE | `/api/v1/transportes/:id` | (inactivación lógica) | HU-48 |
| POST | `/api/v1/paquetes/:id/transportes` | Programar el transporte de un paquete | HU-49 |
| GET | `/api/v1/paquetes/:id/transportes` | Listar o consultar transportes | HU-49 |

## Criterios de éxito

- **SC-001**: El 100 % de los transportes programados pertenece a proveedores con contrato vigente en la fecha del servicio.
- **SC-002**: El Administrador encuentra un transporte disponible para una fecha en menos de 30 segundos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `6c192ac` | feat(008): transporte - CRUD, programaciones, validacion de contrato y capacidad |
| `ebee1ca` | feat(008-transporte): transporte |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Transportes disponibles, su programación en los paquetes y la agenda de salidas del agente.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/transporte.html` | Administrador | `pages/mgmt-transporte.page.js` + `core/bind.js` | Lista con filtros, modal de creación, Actualizar, Cambiar estado y tabla CRUD de programaciones |
| `HTML/Management_Dashboard/paquetes.html` | Administrador | `pages/mgmt-paquetes.page.js` | «Transportes del paquete» y «Programar transporte» |
| `HTML/Worker_Dashboard/agenda.html` | Agente de viajes | `pages/worker.page.js` | Transportes y programaciones en solo lectura |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-45 / HU-46 / HU-48 Registrar, editar, consultar y cambiar estado | Gestión › Transporte | `transportes.*` |
| HU-47 Validar contrato vigente | Validación del backend; la interfaz muestra el mensaje de error devuelto | `transportes.crear` (respuesta 4xx) |
| HU-49 Programar transporte en un paquete | Gestión › Paquetes y tabla de programaciones; agenda del agente | `paquetes.programarTransporte`, `paquetes.listarTransportes`, `programaciones.*` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (12 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `paquetes.listarTransportes` | GET | `/api/v1/paquetes/:id/transportes` | /paquetes:ver | `paquetes.fetch.js#listarTransportes` | `Management_Dashboard/paquetes.html` |
| `paquetes.programarTransporte` | POST | `/api/v1/paquetes/:id/transportes` | /paquetes:editar | `paquetes.fetch.js#programarTransporte` | `Management_Dashboard/paquetes.html` |
| `transportes.crear` | POST | `/api/v1/transportes` | transportes:crear | `transportes.fetch.js#crear` | `Management_Dashboard/transporte.html` |
| `transportes.listar` | GET | `/api/v1/transportes` | transportes:ver | `transportes.fetch.js#listar` | `Management_Dashboard/transporte.html`, `Worker_Dashboard/agenda.html` |
| `transportes.obtener` | GET | `/api/v1/transportes/:id` | transportes:ver | `transportes.fetch.js#obtener` | `Management_Dashboard/transporte.html` |
| `transportes.actualizar` | PUT | `/api/v1/transportes/:id` | transportes:editar | `transportes.fetch.js#actualizar` | `Management_Dashboard/transporte.html` |
| `transportes.cambiarEstado` | PATCH | `/api/v1/transportes/:id/estado` | transportes:cambiar_estado | `transportes.fetch.js#cambiarEstado` | `Management_Dashboard/transporte.html` |
| `programaciones.crear` | POST | `/api/v1/programaciones-transporte` | PUBLIC* | `programaciones.fetch.js#crear` | `Management_Dashboard/transporte.html` |
| `programaciones.listar` | GET | `/api/v1/programaciones-transporte` | PUBLIC* | `programaciones.fetch.js#listar` | `Management_Dashboard/transporte.html`, `Worker_Dashboard/agenda.html`, `Worker_Dashboard/index.html` |
| `programaciones.obtener` | GET | `/api/v1/programaciones-transporte/:id` | PUBLIC* | `programaciones.fetch.js#obtener` | `Management_Dashboard/transporte.html` |
| `programaciones.actualizar` | PUT | `/api/v1/programaciones-transporte/:id` | PUBLIC* | `programaciones.fetch.js#actualizar` | `Management_Dashboard/transporte.html` |
| `programaciones.eliminar` | DELETE | `/api/v1/programaciones-transporte/:id` | PUBLIC* | `programaciones.fetch.js#eliminar` | `Management_Dashboard/transporte.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`paquetes.fetch.js`, `programaciones.fetch.js`, `transportes.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/transporte.html`, `HTML/Management_Dashboard/paquetes.html`, `HTML/Worker_Dashboard/agenda.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- Los errores de validación del backend se muestran tal cual en la región `data-result` (sin reescribir el mensaje).

## B.7 Limitaciones y pendientes

- El router genérico `/programaciones-transporte` responde sin token (G4).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 12 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
