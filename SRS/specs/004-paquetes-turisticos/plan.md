# Plan de implementación — Paquetes turísticos

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `004-paquetes-turisticos`
- **Rama de feature**: `004-paquetes-turisticos`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/004-paquetes-turisticos/spec.md`

## Resumen

Permite diseñar y personalizar paquetes turísticos con sus servicios (transporte, alojamiento, actividades, traslados), precio por persona, fechas y capacidad, y publicarlos en el catálogo que ven los clientes. Actores: Administrador, Cliente, Visitante.

## Historias de usuario

- Historia 1 — Crear un paquete turístico (Prioridad: P1) · HU-21
- Historia 2 — Listar paquetes turísticos (Prioridad: P1) · HU-22
- Historia 3 — Buscar paquetes turísticos (Prioridad: P2) · HU-23
- Historia 4 — Editar un paquete turístico (Prioridad: P1) · HU-24
- Historia 5 — Ver el detalle de un paquete (Prioridad: P2) · HU-25
- Historia 6 — Cambiar el estado de un paquete (Prioridad: P1) · HU-26
- Historia 7 — Asociar servicios de proveedores al paquete (Prioridad: P1) · HU-27
- Historia 8 — Consultar el catálogo de paquetes (Prioridad: P1) · HU-28

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/004-paquetes-turisticos/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (PaqueteTuristico, ServicioPaquete) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/004-paquetes-turisticos/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir crear paquetes con nombre (≤100, sin HTML), descripción (≤500), destino principal, tipo de destino, servicios incluidos, precio base por persona, rango de fechas y capacidad máxima. *(RF-PAQ-01 · HU-21)*
- **FR-002**: El sistema DEBE validar que el precio sea positivo con dos decimales, que la fecha fin sea igual o posterior a la de inicio y que la capacidad esté entre 1 y 9999. *(RF-PAQ-02 · HU-21)*
- **FR-003**: El sistema DEBE crear el paquete en estado borrador y rechazar nombres duplicados. *(RF-PAQ-03 · HU-21)*
- **FR-004**: El sistema DEBE listar los paquetes con nombre, descripción breve, precio, estado, cupos disponibles y fecha de modificación, paginados de 10 en 10. *(RF-PAQ-04 · HU-22)*
- **FR-005**: El sistema DEBE ofrecer en cada paquete las acciones ver detalle, editar y cambiar estado. *(RF-PAQ-05 · HU-22)*
- **FR-006**: El sistema DEBE buscar paquetes por palabras clave en nombre, destino y descripción, sin distinguir mayúsculas ni tildes. *(RF-PAQ-06 · HU-23)*
- **FR-007**: El sistema DEBE mostrar un mensaje claro cuando la búsqueda no tenga resultados. *(RF-PAQ-07 · HU-23)*
- **FR-008**: El sistema DEBE permitir editar todos los datos de un paquete con el formulario precargado y las mismas validaciones de la creación. *(RF-PAQ-08 · HU-24)*
- **FR-009**: El sistema DEBE impedir reducir la capacidad por debajo de los cupos reservados. *(RF-PAQ-09 · HU-24)*
- **FR-010**: El sistema DEBE permitir cancelar la edición sin guardar cambios. *(RF-PAQ-10 · HU-24)*
- **FR-011**: El sistema DEBE aplicar el nuevo precio solo a las reservas creadas después del cambio. *(RF-PAQ-11 · HU-24)*
- **FR-012**: El sistema DEBE mostrar el detalle del paquete con precio desglosado, servicios incluidos y su proveedor, fechas, capacidad, cupos disponibles, itinerario y estado. *(RF-PAQ-12 · HU-25)*
- **FR-013**: El sistema DEBE permitir cambiar el estado de un paquete desde el listado o el detalle, con confirmación y mensaje de resultado. *(RF-PAQ-13 · HU-26)*
- **FR-014**: El sistema DEBE exigir al menos un servicio incluido y un itinerario activo para publicar un paquete. *(RF-PAQ-14 · HU-26)*
- **FR-015**: El sistema DEBE impedir inactivar paquetes con reservas confirmadas futuras. *(RF-PAQ-15 · HU-26)*
- **FR-016**: El sistema DEBE reflejar el cambio de estado inmediatamente en el listado, en las búsquedas y en el catálogo. *(RF-PAQ-16 · HU-26)*
- **FR-017**: El sistema DEBE permitir asociar a un paquete servicios de proveedores con tipo, descripción y precio incluido. *(RF-PAQ-17 · HU-27)*
- **FR-018**: El sistema DEBE permitir asociar solo servicios de proveedores activos con contrato vigente en las fechas del paquete. *(RF-PAQ-18 · HU-27)*
- **FR-019**: El sistema DEBE permitir retirar servicios del paquete manteniendo al menos uno en los paquetes publicados. *(RF-PAQ-19 · HU-27)*
- **FR-020**: El sistema DEBE mostrar públicamente los paquetes publicados vigentes con nombre, destino, fechas, precio por persona y cupos disponibles. *(RF-PAQ-20 · HU-28)*
- **FR-021**: El sistema DEBE permitir filtrar el catálogo por destino, tipo de destino, rango de fechas y precio máximo. *(RF-PAQ-21 · HU-28)*
- **FR-022**: El sistema DEBE marcar como agotados los paquetes sin cupos e impedir su reserva. *(RF-PAQ-22 · HU-28)*
- **FR-023**: El sistema DEBE mostrar en el detalle público los servicios incluidos, el itinerario y las políticas. *(RF-PAQ-23 · HU-28)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/paquetes` | Crear un paquete turístico | HU-21 |
| GET | `/api/v1/paquetes?page&limit&estado` | Listar paquetes turísticos | HU-22 |
| GET | `/api/v1/paquetes?q` | Buscar paquetes turísticos | HU-23 |
| GET | `/api/v1/paquetes/:id` | Editar un paquete turístico | HU-24, HU-25 |
| PUT | `/api/v1/paquetes/:id` | Actualizar (paquetes) | HU-24 |
| PATCH | `/api/v1/paquetes/:id/estado` | Cambiar el estado de un paquete | HU-26 |
| POST | `/api/v1/paquetes/:id/servicios` | Asociar servicios de proveedores al paquete | HU-27 |
| DELETE | `/api/v1/paquetes/:id/servicios/:idServicio` | Inactivar (eliminación lógica) | HU-27 |
| GET | `/api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax` | Consultar el catálogo de paquetes | HU-28 |
| GET | `/api/v1/catalogo/paquetes/:id` | Consultar detalle (paquetes) | HU-28 |

## Criterios de éxito

- **SC-001**: El Administrador crea y publica un paquete completo (datos, servicios e itinerario) en menos de 10 minutos.
- **SC-002**: El 0 % de los paquetes inactivos o en borrador aparece en el catálogo de clientes.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `c12f005` | feat(004): paquetes turisticos - CRUD, state machine, services, public catalog |
| `194293b` | feat(004-paquetes-turisticos): paquetes turisticos |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Administración de paquetes y de sus servicios incluidos, y el catálogo público que ven los visitantes y los clientes.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/paquetes.html` | Administrador | `pages/mgmt-paquetes.page.js` + `core/bind.js` | Pestañas `tab-paquetes` y `tab-serviciosPaquete`; lista con filtros; modal de creación; Actualizar, Cambiar estado, Asociar y Eliminar servicio |
| `index.html` | Público | `pages/home.page.js` + `core/packages-view.js` | Índice de paquetes destacados |
| `HTML/Main/catalogo.html` | Público | `pages/catalogo.page.js` | Barra de filtros `destino`, `tipo`, `desde`, `hasta`, `precioMax` sincronizada con la URL; resultados paginados |
| `HTML/Main/paquetes.html` | Público | `pages/paquetes.page.js` | Listado de paquetes |
| `HTML/Main/paquete-detalle.html` | Público | `pages/paquete-detalle.page.js` | Ficha del paquete, servicios, itinerario, disponibilidad y clima |
| `HTML/Worker_Dashboard/agenda.html` | Agente de viajes | `pages/worker.page.js` | Paquetes en solo lectura |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-21 Crear un paquete | Modal de creación en Gestión › Paquetes | `paquetes.crear` |
| HU-22 Listar paquetes | Lista paginada de Gestión › Paquetes; agenda del agente | `paquetes.listar` |
| HU-23 Buscar paquetes | Filtros de la lista de Gestión › Paquetes | `paquetes.listar` |
| HU-24 Editar un paquete | Formulario «Actualizar» | `paquetes.actualizar` |
| HU-25 Ver el detalle | «Consultar por ID» y acción de fila | `paquetes.obtener` |
| HU-26 Cambiar el estado | Formulario «Cambiar estado» | `paquetes.cambiarEstado` |
| HU-27 Asociar servicios | «Asociar servicio», «Eliminar servicio» y pestaña Servicios | `paquetes.asociarServicio`, `paquetes.eliminarServicio`, `serviciosPaquete.*` |
| HU-28 Catálogo público | Portada, Main › Catálogo (barra de filtros `m-barra`), Main › Paquetes y ficha de detalle | `catalogo.listarPaquetes`, `catalogo.obtenerPaquete`, `catalogo.obtenerDisponibilidad` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (15 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `catalogo.listarPaquetes` | GET | `/api/v1/catalogo/paquetes` | PUBLIC | `catalogo.fetch.js#listarPaquetes` | `Main/catalogo.html`, `Main/paquetes.html`, `Personal_Dashboard/reservar.html`, `index.html` |
| `catalogo.obtenerPaquete` | GET | `/api/v1/catalogo/paquetes/:id` | PUBLIC | `catalogo.fetch.js#obtenerPaquete` | `Main/paquete-detalle.html`, `Personal_Dashboard/reservar.html` |
| `catalogo.obtenerDisponibilidad` | GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | PUBLIC | `catalogo.fetch.js#obtenerDisponibilidad` | `Main/paquete-detalle.html`, `Personal_Dashboard/reservar.html` |
| `paquetes.crear` | POST | `/api/v1/paquetes` | /paquetes:crear | `paquetes.fetch.js#crear` | `Management_Dashboard/paquetes.html` |
| `paquetes.listar` | GET | `/api/v1/paquetes` | /paquetes:ver | `paquetes.fetch.js#listar` | `Management_Dashboard/paquetes.html`, `Worker_Dashboard/agenda.html`, `Worker_Dashboard/index.html` |
| `paquetes.obtener` | GET | `/api/v1/paquetes/:id` | /paquetes:ver | `paquetes.fetch.js#obtener` | `Management_Dashboard/paquetes.html` |
| `paquetes.actualizar` | PUT | `/api/v1/paquetes/:id` | /paquetes:editar | `paquetes.fetch.js#actualizar` | `Management_Dashboard/paquetes.html` |
| `paquetes.cambiarEstado` | PATCH | `/api/v1/paquetes/:id/estado` | /paquetes:cambiar_estado | `paquetes.fetch.js#cambiarEstado` | `Management_Dashboard/paquetes.html` |
| `paquetes.asociarServicio` | POST | `/api/v1/paquetes/:id/servicios` | /paquetes:editar | `paquetes.fetch.js#asociarServicio` | `Management_Dashboard/paquetes.html` |
| `paquetes.eliminarServicio` | DELETE | `/api/v1/paquetes/:id/servicios/:idServicio` | /paquetes:editar | `paquetes.fetch.js#eliminarServicio` | `Management_Dashboard/paquetes.html` |
| `serviciosPaquete.crear` | POST | `/api/v1/servicios-paquete` | PUBLIC* | `serviciosPaquete.fetch.js#crear` | `Management_Dashboard/paquetes.html` |
| `serviciosPaquete.listar` | GET | `/api/v1/servicios-paquete` | PUBLIC* | `serviciosPaquete.fetch.js#listar` | `Management_Dashboard/paquetes.html` |
| `serviciosPaquete.obtener` | GET | `/api/v1/servicios-paquete/:id` | PUBLIC* | `serviciosPaquete.fetch.js#obtener` | `Management_Dashboard/paquetes.html` |
| `serviciosPaquete.actualizar` | PUT | `/api/v1/servicios-paquete/:id` | PUBLIC* | `serviciosPaquete.fetch.js#actualizar` | `Management_Dashboard/paquetes.html` |
| `serviciosPaquete.eliminar` | DELETE | `/api/v1/servicios-paquete/:id` | PUBLIC* | `serviciosPaquete.fetch.js#eliminar` | `Management_Dashboard/paquetes.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`catalogo.fetch.js`, `paquetes.fetch.js`, `serviciosPaquete.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/paquetes.html`, `index.html`, `HTML/Main/catalogo.html`, `HTML/Main/paquetes.html`, `HTML/Main/paquete-detalle.html`, `HTML/Worker_Dashboard/agenda.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- El catálogo copia los filtros a la URL (`?destino=…&page=…`), así un enlace reproduce la búsqueda.
- Los precios y fechas se formatean con `core/format.js` (es-CO, COP).
- Si el paquete no existe, la ficha de detalle pasa a `data-state="empty"` con enlace al catálogo.

## B.7 Limitaciones y pendientes

- El router genérico `/servicios-paquete` responde sin token (G4).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 15 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
