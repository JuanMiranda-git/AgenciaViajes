# Plan de implementación — Relación con clientes (CRM)

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `012-crm-clientes`
- **Rama de feature**: `012-crm-clientes`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/012-crm-clientes/spec.md`

## Resumen

Registra y gestiona la información de los clientes, sus preferencias, interacciones, clasificación por intereses e historial de reservas, y atiende sus peticiones, quejas y reclamos. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Registrar una interacción con un cliente (Prioridad: P2) · HU-63
- Historia 2 — Clasificar a los clientes por intereses (Prioridad: P2) · HU-64
- Historia 3 — Consultar el historial completo de un cliente (Prioridad: P2) · HU-65
- Historia 4 — Registrar y actualizar la ficha del cliente (Prioridad: P1) · HU-66
- Historia 5 — Radicar una PQR (Prioridad: P2) · HU-67
- Historia 6 — Responder una PQR (Prioridad: P2) · HU-68

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/012-crm-clientes/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Cliente, Interaccion, CategoriaInteres, ClienteCategoria, PQR) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/012-crm-clientes/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE registrar interacciones con cliente, tipo, descripción y resultado, asignando automáticamente fecha, hora y usuario. *(RF-CRM-01 · HU-63)*
- **FR-002**: El sistema DEBE permitir crear categorías de interés y asignar una o más a cada cliente. *(RF-CRM-02 · HU-64)*
- **FR-003**: El sistema DEBE filtrar clientes por categoría y exportar el listado para campañas. *(RF-CRM-03 · HU-64)*
- **FR-004**: El sistema DEBE mostrar en una vista el historial del cliente con reservas, ventas, interacciones, PQR y encuestas ordenados por fecha. *(RF-CRM-04 · HU-65)*
- **FR-005**: El sistema DEBE permitir registrar fichas de cliente con documento, nombre, correo, celular, fecha de nacimiento, ciudad, preferencias y autorización de datos, con o sin cuenta de usuario. *(RF-CRM-05 · HU-66)*
- **FR-006**: El sistema DEBE impedir fichas duplicadas por documento y vincular la ficha a la cuenta cuando el cliente se registre. *(RF-CRM-06 · HU-66)*
- **FR-007**: El sistema DEBE permitir al Cliente actualizar sus datos de contacto y preferencias. *(RF-CRM-07 · HU-66)*
- **FR-008**: El sistema DEBE listar y buscar clientes por documento, nombre o correo. *(RF-CRM-08 · HU-66)*
- **FR-009**: El sistema DEBE permitir al Cliente radicar PQR con tipo, descripción y reserva opcional, asignando un número de radicado. *(RF-CRM-09 · HU-67)*
- **FR-010**: El sistema DEBE enviar al cliente el radicado por correo y mostrarle el estado y la respuesta de sus PQR. *(RF-CRM-10 · HU-67)*
- **FR-011**: El sistema DEBE mostrar la bandeja de PQR con días transcurridos y resaltar las que superen 10 días. *(RF-CRM-11 · HU-68)*
- **FR-012**: El sistema DEBE permitir responder una PQR, notificando la respuesta al cliente, y cerrarla. *(RF-CRM-12 · HU-68)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/clientes/:id/interacciones` | Registrar una interacción con un cliente | HU-63 |
| GET | `/api/v1/categorias-interes` | Clasificar a los clientes por intereses | HU-64 |
| POST | `/api/v1/categorias-interes` | Registrar (categorias interes) | HU-64 |
| PUT | `/api/v1/clientes/:id/categorias` | Actualizar (categorias) | HU-64 |
| GET | `/api/v1/clientes?categoria` | Listar o consultar clientes | HU-64 |
| GET | `/api/v1/clientes/:id/historial` | Consultar el historial completo de un cliente | HU-65 |
| POST | `/api/v1/clientes` | Registrar y actualizar la ficha del cliente | HU-66 |
| GET | `/api/v1/clientes?q` | Listar o consultar clientes | HU-66 |
| PUT | `/api/v1/clientes/:id` | Actualizar (clientes) | HU-66 |
| PUT | `/api/v1/clientes/me` | Actualizar (me) | HU-66 |
| POST | `/api/v1/pqr` | Radicar una PQR | HU-67 |
| GET | `/api/v1/clientes/me/pqr` | Listar o consultar pqr | HU-67 |
| GET | `/api/v1/pqr?estado` | Responder una PQR | HU-68 |
| PATCH | `/api/v1/pqr/:id/respuesta` | Actualizar respuesta | HU-68 |
| PATCH | `/api/v1/pqr/:id/cierre` | Actualizar cierre | HU-68 |

## Criterios de éxito

- **SC-001**: El personal ve en una sola vista el historial completo de un cliente en menos de 5 segundos.
- **SC-002**: El 100 % de las PQR tiene radicado y fecha de respuesta registrada.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `67b2108` | feat(012): CRM clientes - fichas, historial, interacciones, categorias y PQR |
| `8057610` | feat(012-crm-clientes): CRM de clientes |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Ficha de clientes, interacciones, categorías de interés, historial y PQR, tanto desde Gestión como desde el área del cliente.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/clientes.html` | Administrador | `pages/mgmt-clientes.page.js` + `core/bind.js` | Lista, modal de creación, Actualizar, Historial, Registrar interacción, Asignar categorías, tablas de interacciones y cliente-categorías, categorías de interés |
| `HTML/Management_Dashboard/pqr.html` | Administrador | `pages/mgmt-pqr.page.js` | Lista de PQR, Responder y Cerrar |
| `HTML/Management_Dashboard/index.html` | Administrador | `pages/mgmt-index.page.js` | PQR abiertas en el resumen |
| `HTML/Personal_Dashboard/perfil.html` | Cliente | `pages/personal-perfil.page.js` | Ver y editar el perfil propio |
| `HTML/Personal_Dashboard/pqr.html` | Cliente | `pages/personal-pqr.page.js` | Mis PQR y radicar una nueva |
| `HTML/Personal_Dashboard/index.html` | Cliente | `pages/personal-index.page.js` | Resumen de reservas y PQR propias |
| `HTML/Main/pqr.html` | Público / Cliente | `pages/pqr-publico.page.js` | Formulario de PQR; sin sesión muestra «Inicia sesión para radicar» |
| `HTML/Worker_Dashboard/clientes.html` | Agente de viajes | `pages/worker.page.js` | Lista de clientes en solo lectura |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-63 Registrar interacciones | Gestión › Clientes | `clientes.registrarInteraccion`, `interacciones.*` |
| HU-64 Categorías de interés | Gestión › Clientes | `clientes.setCategorias`, `categoriasInteres.*`, `clienteCategorias.*` |
| HU-65 Historial del cliente | Gestión › Clientes, «Historial» | `clientes.historial` |
| HU-66 Ficha del cliente | Gestión › Clientes y Personal › Perfil | `clientes.crear`, `clientes.listar`, `clientes.obtener`, `clientes.actualizar`, `clientes.obtenerPropio`, `clientes.actualizarPropio` |
| HU-67 Radicar PQR | Personal › PQR y Main › PQR | `pqr.crear`, `clientes.obtenerPropiosPqr` |
| HU-68 Gestionar PQR | Gestión › PQR y Resumen | `pqr.listar`, `pqr.responder`, `pqr.cerrar` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (26 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `clientes.obtenerPropio` | GET | `/api/v1/clientes/me` | AUTH | `clientes.fetch.js#obtenerPropio` | `Personal_Dashboard/encuestas.html`, `Personal_Dashboard/perfil.html`, `Personal_Dashboard/reservar.html` |
| `clientes.actualizarPropio` | PUT | `/api/v1/clientes/me` | AUTH | `clientes.fetch.js#actualizarPropio` | `Personal_Dashboard/perfil.html` |
| `clientes.obtenerPropiasReservas` | GET | `/api/v1/clientes/me/reservas` | AUTH | `clientes.fetch.js#obtenerPropiasReservas` | `Personal_Dashboard/encuestas.html`, `Personal_Dashboard/index.html`, `Personal_Dashboard/reservas.html` |
| `clientes.obtenerPropiosPqr` | GET | `/api/v1/clientes/me/pqr` | AUTH | `clientes.fetch.js#obtenerPropiosPqr` | `Personal_Dashboard/index.html`, `Personal_Dashboard/pqr.html` |
| `clientes.crear` | POST | `/api/v1/clientes` | clientes:crear | `clientes.fetch.js#crear` | `Management_Dashboard/clientes.html` |
| `clientes.listar` | GET | `/api/v1/clientes` | clientes:ver | `clientes.fetch.js#listar` | `Management_Dashboard/clientes.html`, `Worker_Dashboard/clientes.html` |
| `clientes.obtener` | GET | `/api/v1/clientes/:id` | clientes:ver | `clientes.fetch.js#obtener` | `Management_Dashboard/clientes.html` |
| `clientes.actualizar` | PUT | `/api/v1/clientes/:id` | clientes:editar | `clientes.fetch.js#actualizar` | `Management_Dashboard/clientes.html` |
| `clientes.historial` | GET | `/api/v1/clientes/:id/historial` | clientes:ver | `clientes.fetch.js#historial` | `Management_Dashboard/clientes.html` |
| `clientes.registrarInteraccion` | POST | `/api/v1/clientes/:id/interacciones` | clientes:editar | `clientes.fetch.js#registrarInteraccion` | `Management_Dashboard/clientes.html` |
| `clientes.setCategorias` | PUT | `/api/v1/clientes/:id/categorias` | clientes:editar | `clientes.fetch.js#setCategorias` | `Management_Dashboard/clientes.html` |
| `clienteCategorias.crear` | POST | `/api/v1/cliente-categorias` | PUBLIC* | `clienteCategorias.fetch.js#crear` | `Management_Dashboard/clientes.html` |
| `clienteCategorias.listar` | GET | `/api/v1/cliente-categorias` | PUBLIC* | `clienteCategorias.fetch.js#listar` | `Management_Dashboard/clientes.html` |
| `clienteCategorias.obtener` | GET | `/api/v1/cliente-categorias/:idCliente/:idCategoria` | PUBLIC* | `clienteCategorias.fetch.js#obtener` | `Management_Dashboard/clientes.html` |
| `clienteCategorias.eliminar` | DELETE | `/api/v1/cliente-categorias/:idCliente/:idCategoria` | PUBLIC* | `clienteCategorias.fetch.js#eliminar` | `Management_Dashboard/clientes.html` |
| `pqr.crear` | POST | `/api/v1/pqr` | AUTH | `pqr.fetch.js#crear` | `Main/pqr.html`, `Personal_Dashboard/pqr.html` |
| `pqr.listar` | GET | `/api/v1/pqr` | pqr:ver | `pqr.fetch.js#listar` | `Management_Dashboard/index.html`, `Management_Dashboard/pqr.html` |
| `pqr.responder` | PATCH | `/api/v1/pqr/:id/respuesta` | pqr:editar | `pqr.fetch.js#responder` | `Management_Dashboard/pqr.html` |
| `pqr.cerrar` | PATCH | `/api/v1/pqr/:id/cierre` | pqr:editar | `pqr.fetch.js#cerrar` | `Management_Dashboard/pqr.html` |
| `categoriasInteres.listar` | GET | `/api/v1/categorias-interes` | clientes:ver | `categoriasInteres.fetch.js#listar` | `Management_Dashboard/clientes.html` |
| `categoriasInteres.crear` | POST | `/api/v1/categorias-interes` | clientes:crear | `categoriasInteres.fetch.js#crear` | `Management_Dashboard/clientes.html` |
| `interacciones.crear` | POST | `/api/v1/interacciones` | PUBLIC* | `interacciones.fetch.js#crear` | `Management_Dashboard/clientes.html` |
| `interacciones.listar` | GET | `/api/v1/interacciones` | PUBLIC* | `interacciones.fetch.js#listar` | `Management_Dashboard/clientes.html` |
| `interacciones.obtener` | GET | `/api/v1/interacciones/:id` | PUBLIC* | `interacciones.fetch.js#obtener` | `Management_Dashboard/clientes.html` |
| `interacciones.actualizar` | PUT | `/api/v1/interacciones/:id` | PUBLIC* | `interacciones.fetch.js#actualizar` | `Management_Dashboard/clientes.html` |
| `interacciones.eliminar` | DELETE | `/api/v1/interacciones/:id` | PUBLIC* | `interacciones.fetch.js#eliminar` | `Management_Dashboard/clientes.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`categoriasInteres.fetch.js`, `clienteCategorias.fetch.js`, `clientes.fetch.js`, `interacciones.fetch.js`, `pqr.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/clientes.html`, `HTML/Management_Dashboard/pqr.html`, `HTML/Management_Dashboard/index.html`, `HTML/Personal_Dashboard/perfil.html`, `HTML/Personal_Dashboard/pqr.html`, `HTML/Personal_Dashboard/index.html`, `HTML/Main/pqr.html`, `HTML/Worker_Dashboard/clientes.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- El área del cliente solo usa rutas `/clientes/me/*`; nunca pide un id de cliente.
- El formulario público de PQR exige sesión de cliente; sin ella muestra el enlace a iniciar sesión.

## B.7 Limitaciones y pendientes

- `/clientes/me/pqr` no devuelve el texto de la respuesta, así que el cliente ve el estado pero no la respuesta.
- Los routers genéricos `/interacciones` y `/cliente-categorias` responden sin token (G4).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 26 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
