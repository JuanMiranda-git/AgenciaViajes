# Plan de implementación — Proveedores

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `006-proveedores`
- **Rama de feature**: `006-proveedores`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/006-proveedores/spec.md`

## Resumen

Centraliza la información de hoteles, aerolíneas, empresas de transporte, guías turísticos y otros proveedores, y los servicios que ofrecen, para controlar las relaciones comerciales. Actores: Administrador.

## Historias de usuario

- Historia 1 — Registrar un proveedor (Prioridad: P1) · HU-36
- Historia 2 — Consultar proveedores (Prioridad: P1) · HU-37
- Historia 3 — Actualizar un proveedor (Prioridad: P2) · HU-38
- Historia 4 — Cambiar el estado de un proveedor (Prioridad: P2) · HU-39
- Historia 5 — Registrar los servicios de un proveedor (Prioridad: P2) · HU-40

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/006-proveedores/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Proveedor, ServicioProveedor) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/006-proveedores/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir registrar proveedores con nombre, NIT, tipo, RNT opcional, contacto, teléfono, correo, dirección y ciudad. *(RF-PRO-01 · HU-36)*
- **FR-002**: El sistema DEBE validar los campos obligatorios y la unicidad del NIT. *(RF-PRO-02 · HU-36)*
- **FR-003**: El sistema DEBE confirmar el registro con un mensaje. *(RF-PRO-03 · HU-36)*
- **FR-004**: El sistema DEBE listar los proveedores con nombre, tipo, contacto, estado y estado del contrato, con búsqueda por nombre o NIT y filtros por tipo y estado. *(RF-PRO-04 · HU-37)*
- **FR-005**: El sistema DEBE informar cuando no haya proveedores disponibles con los filtros aplicados. *(RF-PRO-05 · HU-37)*
- **FR-006**: El sistema DEBE mostrar el detalle del proveedor con sus servicios, contratos y transportes. *(RF-PRO-06 · HU-37)*
- **FR-007**: El sistema DEBE permitir editar los datos de un proveedor con las validaciones del registro. *(RF-PRO-07 · HU-38)*
- **FR-008**: El sistema DEBE confirmar la actualización con un mensaje. *(RF-PRO-08 · HU-38)*
- **FR-009**: El sistema DEBE permitir cambiar el estado de un proveedor con confirmación. *(RF-PRO-09 · HU-39)*
- **FR-010**: El sistema DEBE impedir inactivar proveedores con servicios en paquetes publicados o transportes programados futuros. *(RF-PRO-10 · HU-39)*
- **FR-011**: El sistema DEBE permitir registrar, editar e inactivar servicios de un proveedor con nombre, tipo, tarifa y unidad. *(RF-PRO-11 · HU-40)*
- **FR-012**: El sistema DEBE ofrecer para los paquetes solo servicios activos de proveedores activos. *(RF-PRO-12 · HU-40)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/proveedores` | Registrar un proveedor | HU-36 |
| GET | `/api/v1/proveedores?page&limit&q&tipo&estado` | Consultar proveedores | HU-37 |
| GET | `/api/v1/proveedores/:id` | Consultar detalle (proveedores) | HU-37 |
| PUT | `/api/v1/proveedores/:id` | Actualizar un proveedor | HU-38 |
| PATCH | `/api/v1/proveedores/:id/estado` | Cambiar el estado de un proveedor | HU-39 |
| DELETE | `/api/v1/proveedores/:id` | (inactivación lógica) | HU-39 |
| GET | `/api/v1/proveedores/:id/servicios` | Registrar los servicios de un proveedor | HU-40 |
| POST | `/api/v1/proveedores/:id/servicios` | Registrar (servicios) | HU-40 |
| PUT | `/api/v1/servicios-proveedor/:id` | Actualizar (servicios proveedor) | HU-40 |

## Criterios de éxito

- **SC-001**: El Administrador registra un proveedor con sus servicios en menos de 3 minutos.
- **SC-002**: El 100 % de las asignaciones a paquetes usa proveedores activos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `fca17db` | feat(006): proveedores - CRUD, NIT unico, servicios y bloqueo por paquetes publicados |
| `953ebf3` | feat(006-proveedores): proveedores |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Administración de proveedores y de los servicios que ofrece cada uno.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/proveedores.html` | Administrador | `pages/mgmt-proveedores.page.js` + `core/bind.js` | Lista con filtros, modal de creación, Actualizar, Cambiar estado y sección «Servicios del proveedor» (listar, crear, actualizar, cambiar estado) |
| `HTML/Main/proveedores.html` | Público | `pages/publico.page.js` | Página informativa estática (sin llamadas a la API) |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-36 Registrar un proveedor | Modal de creación en Gestión › Proveedores | `proveedores.crear` |
| HU-37 Consultar proveedores | Lista con filtros, «Consultar por ID» | `proveedores.listar`, `proveedores.obtener` |
| HU-38 Actualizar un proveedor | Formulario «Actualizar» | `proveedores.actualizar` |
| HU-39 Cambiar el estado | Formulario «Cambiar estado» | `proveedores.cambiarEstado` |
| HU-40 Servicios del proveedor | Sección «Servicios del proveedor» | `proveedores.listarServicios`, `proveedores.crearServicio`, `serviciosProveedor.actualizar`, `serviciosProveedor.cambiarEstado` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (9 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `proveedores.crear` | POST | `/api/v1/proveedores` | proveedores:crear | `proveedores.fetch.js#crear` | `Management_Dashboard/proveedores.html` |
| `proveedores.listar` | GET | `/api/v1/proveedores` | proveedores:ver | `proveedores.fetch.js#listar` | `Management_Dashboard/proveedores.html` |
| `proveedores.obtener` | GET | `/api/v1/proveedores/:id` | proveedores:ver | `proveedores.fetch.js#obtener` | `Management_Dashboard/proveedores.html` |
| `proveedores.actualizar` | PUT | `/api/v1/proveedores/:id` | proveedores:editar | `proveedores.fetch.js#actualizar` | `Management_Dashboard/proveedores.html` |
| `proveedores.cambiarEstado` | PATCH | `/api/v1/proveedores/:id/estado` | proveedores:cambiar_estado | `proveedores.fetch.js#cambiarEstado` | `Management_Dashboard/proveedores.html` |
| `proveedores.listarServicios` | GET | `/api/v1/proveedores/:id/servicios` | proveedores:ver | `proveedores.fetch.js#listarServicios` | `Management_Dashboard/proveedores.html` |
| `proveedores.crearServicio` | POST | `/api/v1/proveedores/:id/servicios` | proveedores:crear | `proveedores.fetch.js#crearServicio` | `Management_Dashboard/proveedores.html` |
| `serviciosProveedor.actualizar` | PUT | `/api/v1/servicios-proveedor/:id` | proveedores:editar | `serviciosProveedor.fetch.js#actualizar` | `Management_Dashboard/proveedores.html` |
| `serviciosProveedor.cambiarEstado` | PATCH | `/api/v1/servicios-proveedor/:id/estado` | proveedores:cambiar_estado | `serviciosProveedor.fetch.js#cambiarEstado` | `Management_Dashboard/proveedores.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`proveedores.fetch.js`, `serviciosProveedor.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/proveedores.html`, `HTML/Main/proveedores.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- Los servicios se listan con el `id` del proveedor como parámetro (`data-params`).

## B.7 Limitaciones y pendientes

- `Main/proveedores.html` es contenido estático; no lista proveedores reales.
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 9 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
