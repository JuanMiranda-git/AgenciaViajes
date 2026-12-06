# Plan de implementación — Confirmaciones y notificaciones automáticas

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `010-notificaciones`
- **Rama de feature**: `010-notificaciones`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/010-notificaciones/spec.md`

## Resumen

Envía automáticamente a los clientes la confirmación de su reserva, los recordatorios antes del viaje y los avisos de cambios o cancelaciones, con plantillas editables y registro de cada envío. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Configurar las notificaciones automáticas (Prioridad: P2) · HU-55
- Historia 2 — Enviar la confirmación de reserva (Prioridad: P1) · HU-56
- Historia 3 — Enviar recordatorios y avisos de cambios (Prioridad: P2) · HU-57
- Historia 4 — Consultar el registro de envíos y reenviar (Prioridad: P2) · HU-58

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/010-notificaciones/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (PlantillaNotificacion, EnvioNotificacion) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/010-notificaciones/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir activar y desactivar las notificaciones automáticas de forma global y por tipo (confirmación, recordatorio, cambio, cancelación). *(RF-NOT-01 · HU-55)*
- **FR-002**: El sistema DEBE permitir editar el asunto y el cuerpo de cada plantilla con variables permitidas y validar las variables al guardar. *(RF-NOT-02 · HU-55)*
- **FR-003**: El sistema DEBE enviar automáticamente al cliente, al confirmarse una reserva, un correo con el resumen, el voucher en PDF y los próximos pasos. *(RF-NOT-03 · HU-56)*
- **FR-004**: El sistema DEBE reintentar hasta 3 veces los envíos fallidos y registrar el resultado. *(RF-NOT-04 · HU-56)*
- **FR-005**: El sistema DEBE enviar un recordatorio 48 horas antes de la salida con itinerario, documentación requerida y contacto de emergencia. *(RF-NOT-05 · HU-57)*
- **FR-006**: El sistema DEBE enviar un aviso inmediato al cliente cuando su reserva se modifique o cancele. *(RF-NOT-06 · HU-57)*
- **FR-007**: El sistema DEBE registrar cada envío con fecha, tipo, destinatario, reserva, estado y error, y mostrarlo con filtros. *(RF-NOT-07 · HU-58)*
- **FR-008**: El sistema DEBE permitir reenviar las notificaciones fallidas. *(RF-NOT-08 · HU-58)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| GET | `/api/v1/notificaciones/configuracion` | Configurar las notificaciones automáticas | HU-55 |
| PUT | `/api/v1/notificaciones/configuracion` | Actualizar (configuracion) | HU-55 |
| PUT | `/api/v1/plantillas-notificacion/:tipo` | Actualizar (plantillas notificacion) | HU-55 |
| (servicio | `interno` | de notificaciones disparado por PATCH /api/v1/reservas/:id/confirmacion) | HU-56 |
| (tarea | `programada` | cada 15 minutos y servicio interno de notificaciones) | HU-57 |
| GET | `/api/v1/envios-notificacion?estado&tipo` | Consultar el registro de envíos y reenviar | HU-58 |
| POST | `/api/v1/envios-notificacion/:id/reenvio` | Registrar (reenvio) | HU-58 |

## Criterios de éxito

- **SC-001**: El 100 % de las reservas confirmadas genera su correo de confirmación en menos de 2 minutos.
- **SC-002**: Todo envío fallido queda en el registro con su error y puede reenviarse.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `1f380ea` | feat(010): notificaciones - configuracion singleton, plantillas por tipo, historial y reenvio |
| `85c5341` | feat(010-notificaciones): notificaciones |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Configuración de notificaciones, plantillas, registro de envíos y reenvío, además de la consulta del agente.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/notificaciones.html` | Administrador | `pages/mgmt-notificaciones.page.js` + `core/bind.js` | Configuración, plantillas por tipo, registro de envíos con «Reenviar» y tablas CRUD de plantillas, configuración e informes de envío |
| `HTML/Management_Dashboard/reservas.html` | Administrador | `pages/mgmt-reservas.page.js` | «Enviar voucher» (dispara una notificación) |
| `HTML/Worker_Dashboard/notificaciones.html` | Agente de viajes | `pages/worker.page.js` | Configuración, plantillas y envíos en solo lectura |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-55 Configurar notificaciones y plantillas | Gestión › Notificaciones | `notificaciones.obtenerConfiguracion`, `notificaciones.actualizarConfiguracion`, `notificaciones.listarPlantillas`, `notificaciones.actualizarPlantilla`, `plantillas.*`, `configuracionNotif.*` |
| HU-56 Notificación automática de reserva | Automática en el backend; la interfaz muestra el envío del voucher y el registro | `reservas.enviarVoucher`, `enviosNotificacion.listar` |
| HU-57 Recordatorios automáticos | Solo backend; sin pantalla propia | — |
| HU-58 Registro y reenvío | Registro de envíos con «Reenviar» | `enviosNotificacion.listar`, `enviosNotificacion.reenviar`, `informesEnvio.*` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (21 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `notificaciones.obtenerConfiguracion` | GET | `/api/v1/notificaciones/configuracion` | notificaciones:ver | `notificaciones.fetch.js#obtenerConfiguracion` | `Management_Dashboard/notificaciones.html`, `Worker_Dashboard/notificaciones.html` |
| `notificaciones.actualizarConfiguracion` | PUT | `/api/v1/notificaciones/configuracion` | notificaciones:editar | `notificaciones.fetch.js#actualizarConfiguracion` | `Management_Dashboard/notificaciones.html` |
| `notificaciones.listarPlantillas` | GET | `/api/v1/notificaciones/plantillas` | notificaciones:ver | `notificaciones.fetch.js#listarPlantillas` | `Management_Dashboard/notificaciones.html`, `Worker_Dashboard/notificaciones.html` |
| `notificaciones.actualizarPlantilla` | PUT | `/api/v1/notificaciones/plantillas/:tipo` | notificaciones:editar | `notificaciones.fetch.js#actualizarPlantilla` | `Management_Dashboard/notificaciones.html` |
| `enviosNotificacion.listar` | GET | `/api/v1/envios-notificacion` | notificaciones:ver | `enviosNotificacion.fetch.js#listar` | `Management_Dashboard/notificaciones.html`, `Worker_Dashboard/notificaciones.html` |
| `enviosNotificacion.reenviar` | POST | `/api/v1/envios-notificacion/:id/reenvio` | notificaciones:editar | `enviosNotificacion.fetch.js#reenviar` | `Management_Dashboard/notificaciones.html` |
| `plantillas.crear` | POST | `/api/v1/plantillas-notificacion` | PUBLIC* | `plantillas.fetch.js#crear` | `Management_Dashboard/notificaciones.html` |
| `plantillas.listar` | GET | `/api/v1/plantillas-notificacion` | PUBLIC* | `plantillas.fetch.js#listar` | `Management_Dashboard/notificaciones.html` |
| `plantillas.obtener` | GET | `/api/v1/plantillas-notificacion/:id` | PUBLIC* | `plantillas.fetch.js#obtener` | `Management_Dashboard/notificaciones.html` |
| `plantillas.actualizar` | PUT | `/api/v1/plantillas-notificacion/:id` | PUBLIC* | `plantillas.fetch.js#actualizar` | `Management_Dashboard/notificaciones.html` |
| `plantillas.eliminar` | DELETE | `/api/v1/plantillas-notificacion/:id` | PUBLIC* | `plantillas.fetch.js#eliminar` | `Management_Dashboard/notificaciones.html` |
| `configuracionNotif.crear` | POST | `/api/v1/configuracion-notificaciones` | PUBLIC* | `configuracionNotif.fetch.js#crear` | `Management_Dashboard/notificaciones.html` |
| `configuracionNotif.listar` | GET | `/api/v1/configuracion-notificaciones` | PUBLIC* | `configuracionNotif.fetch.js#listar` | `Management_Dashboard/notificaciones.html` |
| `configuracionNotif.obtener` | GET | `/api/v1/configuracion-notificaciones/:id` | PUBLIC* | `configuracionNotif.fetch.js#obtener` | `Management_Dashboard/notificaciones.html` |
| `configuracionNotif.actualizar` | PUT | `/api/v1/configuracion-notificaciones/:id` | PUBLIC* | `configuracionNotif.fetch.js#actualizar` | `Management_Dashboard/notificaciones.html` |
| `configuracionNotif.eliminar` | DELETE | `/api/v1/configuracion-notificaciones/:id` | PUBLIC* | `configuracionNotif.fetch.js#eliminar` | `Management_Dashboard/notificaciones.html` |
| `informesEnvio.crear` | POST | `/api/v1/informes-envio` | PUBLIC* | `informesEnvio.fetch.js#crear` | `Management_Dashboard/notificaciones.html` |
| `informesEnvio.listar` | GET | `/api/v1/informes-envio` | PUBLIC* | `informesEnvio.fetch.js#listar` | `Management_Dashboard/notificaciones.html` |
| `informesEnvio.obtener` | GET | `/api/v1/informes-envio/:id` | PUBLIC* | `informesEnvio.fetch.js#obtener` | `Management_Dashboard/notificaciones.html` |
| `informesEnvio.actualizar` | PUT | `/api/v1/informes-envio/:id` | PUBLIC* | `informesEnvio.fetch.js#actualizar` | `Management_Dashboard/notificaciones.html` |
| `informesEnvio.eliminar` | DELETE | `/api/v1/informes-envio/:id` | PUBLIC* | `informesEnvio.fetch.js#eliminar` | `Management_Dashboard/notificaciones.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`configuracionNotif.fetch.js`, `enviosNotificacion.fetch.js`, `informesEnvio.fetch.js`, `notificaciones.fetch.js`, `plantillas.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/notificaciones.html`, `HTML/Management_Dashboard/reservas.html`, `HTML/Worker_Dashboard/notificaciones.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- «Reenviar» solo pide el id del envío; la respuesta del backend se muestra en la región `data-result`.

## B.7 Limitaciones y pendientes

- No hay servidor SMTP configurado: los envíos quedan registrados pero no salen.
- Los routers genéricos responden sin token (G4).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 21 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
