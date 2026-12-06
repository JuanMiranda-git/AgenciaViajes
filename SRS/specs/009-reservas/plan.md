# Plan de implementación — Reservas

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `009-reservas`
- **Rama de feature**: `009-reservas`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/009-reservas/spec.md`

## Resumen

Permite a los clientes reservar paquetes con su transporte y pasajeros en un flujo unificado, y al personal supervisar, modificar y cancelar reservas desde un panel centralizado, evitando sobreventa. Actores: Cliente, Administrador.

## Historias de usuario

- Historia 1 — Reservar un paquete con su transporte (Prioridad: P1) · HU-50
- Historia 2 — Supervisar las reservas en un panel (Prioridad: P1) · HU-51
- Historia 3 — Confirmar, modificar o cancelar una reserva (Prioridad: P1) · HU-52
- Historia 4 — Consultar mis reservas y generar el informe de viaje (Prioridad: P2) · HU-53
- Historia 5 — Cancelar mi reserva (Prioridad: P2) · HU-54

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/009-reservas/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Reserva, Pasajero) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/009-reservas/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir al Cliente reservar un paquete publicado en un formulario de pasos (paquete, transporte, pasajeros, resumen) con mínimo un pasajero y máximo los cupos disponibles. *(RF-RES-01 · HU-50)*
- **FR-002**: El sistema DEBE autocompletar los datos del cliente como pasajero principal, permitiendo editarlos. *(RF-RES-02 · HU-50)*
- **FR-003**: El sistema DEBE validar datos completos de todos los pasajeros y la compatibilidad de fechas del transporte con el paquete. *(RF-RES-03 · HU-50)*
- **FR-004**: El sistema DEBE calcular el valor total en el servidor y descontar cupos del paquete y del transporte en la misma transacción, rechazando la reserva si no hay cupos. *(RF-RES-04 · HU-50)*
- **FR-005**: El sistema DEBE mostrar un resumen con pasajeros, servicios, valor y políticas antes de confirmar, y emitir el comprobante de la reserva. *(RF-RES-05 · HU-50)*
- **FR-006**: El sistema DEBE mostrar un panel de reservas con filtros por fechas de viaje, estado, destino, proveedor y cliente. *(RF-RES-06 · HU-51)*
- **FR-007**: El sistema DEBE señalar visualmente las reservas con documentación incompleta, pago pendiente y cambios recientes. *(RF-RES-07 · HU-51)*
- **FR-008**: El sistema DEBE ofrecer desde cada reserva el contacto con el cliente por WhatsApp o correo con datos precargados y el reenvío del voucher. *(RF-RES-08 · HU-51)*
- **FR-009**: El sistema DEBE permitir confirmar reservas pendientes y notificar al cliente con el voucher. *(RF-RES-09 · HU-52)*
- **FR-010**: El sistema DEBE permitir editar fechas, pasajeros y servicios adicionales y reasignar proveedor de una reserva, revalidando cupos y recalculando el valor. *(RF-RES-10 · HU-52)*
- **FR-011**: El sistema DEBE impedir cambios que generen sobreventa o fechas incoherentes. *(RF-RES-11 · HU-52)*
- **FR-012**: El sistema DEBE permitir cancelar reservas con motivo, liberar los cupos y notificar al cliente opcionalmente. *(RF-RES-12 · HU-52)*
- **FR-013**: El sistema DEBE listar al Cliente sus reservas activas e históricas con acceso al detalle. *(RF-RES-13 · HU-53)*
- **FR-014**: El sistema DEBE generar el informe PDF de una reserva con encabezado, viaje, itinerario diario, transporte, alojamiento y documentación requerida. *(RF-RES-14 · HU-53)*
- **FR-015**: El sistema DEBE restringir la consulta y el informe a las reservas del propio cliente. *(RF-RES-15 · HU-53)*
- **FR-016**: El sistema DEBE permitir al Cliente cancelar sus reservas pendientes o confirmadas antes de la fecha de viaje, con motivo, liberando cupos. *(RF-RES-16 · HU-54)*
- **FR-017**: El sistema DEBE mostrar la política de cancelación aplicada y marcar la cancelación en el panel del personal. *(RF-RES-17 · HU-54)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/reservas` | Reservar un paquete con su transporte | HU-50 |
| GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | Listar o consultar disponibilidad | HU-50 |
| GET | `/api/v1/reservas?page&limit&desde&hasta&estado&destino&proveedor&cliente` | Supervisar las reservas en un panel | HU-51 |
| GET | `/api/v1/reservas/:id` | Consultar detalle (reservas) | HU-51 |
| POST | `/api/v1/reservas/:id/voucher/envio` | Registrar (envio) | HU-51 |
| PATCH | `/api/v1/reservas/:id/confirmacion` | Confirmar, modificar o cancelar una reserva | HU-52 |
| PUT | `/api/v1/reservas/:id` | Actualizar (reservas) | HU-52 |
| PATCH | `/api/v1/reservas/:id/cancelacion` | Actualizar cancelacion | HU-52, HU-54 |
| GET | `/api/v1/clientes/me/reservas` | Consultar mis reservas y generar el informe de viaje | HU-53 |
| GET | `/api/v1/reservas/:id/informe.pdf` | Listar o consultar informe.pdf | HU-53 |

## Criterios de éxito

- **SC-001**: Un cliente completa una reserva en menos de 5 minutos.
- **SC-002**: El 0 % de los paquetes queda con sobreventa en las pruebas de concurrencia.
- **SC-003**: El personal identifica las reservas con pago pendiente o documentación incompleta en el panel en menos de 10 segundos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `66d2247` | feat(009): reservas - codigo RV, cupos, state machine, cancelacion y pasajeros |
| `1608885` | feat(009-reservas): reservas |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Reserva en línea del cliente (3 pasos), gestión de reservas por el administrador, consulta del agente y la vista «Mis reservas» con su cancelación.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Personal_Dashboard/reservar.html` | Cliente | `pages/personal-reservar.page.js` | Paso 1 «El paquete», paso 2 «El clima en esas fechas», paso 3 «Los pasajeros» (agregar/quitar, `documentacion_completa`) |
| `HTML/Personal_Dashboard/reservas.html` | Cliente | `pages/personal-reservas.page.js` | Mis reservas, informe PDF y cancelación con motivo |
| `HTML/Personal_Dashboard/index.html` | Cliente | `pages/personal-index.page.js` | Resumen de próximas reservas |
| `HTML/Management_Dashboard/reservas.html` | Administrador | `pages/mgmt-reservas.page.js` + `core/bind.js` | Lista, modal de creación, Confirmar, Actualizar, Cancelar, Informe PDF, Enviar voucher y tabla de pasajeros |
| `HTML/Management_Dashboard/index.html` | Administrador | `pages/mgmt-index.page.js` | Reservas recientes |
| `HTML/Worker_Dashboard/reservas.html` | Agente de viajes | `pages/worker.page.js` | Lista, detalle e informe en solo lectura |
| `HTML/Main/paquete-detalle.html` | Público | `pages/paquete-detalle.page.js` | Disponibilidad y botón «Reservar» |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-50 Crear reserva | Personal › Reservar (3 pasos); modal de Gestión › Reservas; tabla de pasajeros | `reservas.crear`, `catalogo.*`, `clientes.obtenerPropio`, `pasajeros.*` |
| HU-51 Listar y consultar reservas | Gestión › Reservas, Resumen y Agente › Reservas | `reservas.listar`, `reservas.obtener` |
| HU-52 Confirmar, editar, cancelar, voucher, informe | Gestión › Reservas | `reservas.confirmar`, `reservas.actualizar`, `reservas.cancelar`, `reservas.enviarVoucher`, `reservas.descargarInforme` |
| HU-53 Mis reservas | Personal › Reservas (con PDF) | `clientes.obtenerPropiasReservas`, `reservas.descargarInforme` |
| HU-54 Cancelar mi reserva | Personal › Reservas, motivo + confirmación | `reservas.cancelar` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (13 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `reservas.crear` | POST | `/api/v1/reservas` | reservas:crear | `reservas.fetch.js#crear` | `Management_Dashboard/reservas.html`, `Personal_Dashboard/reservar.html` |
| `reservas.listar` | GET | `/api/v1/reservas` | reservas:ver | `reservas.fetch.js#listar` | `Management_Dashboard/index.html`, `Management_Dashboard/reservas.html`, `Worker_Dashboard/agenda.html`, `Worker_Dashboard/index.html`, `Worker_Dashboard/reservas.html` |
| `reservas.obtener` | GET | `/api/v1/reservas/:id` | reservas:ver | `reservas.fetch.js#obtener` | `Management_Dashboard/reservas.html`, `Worker_Dashboard/reservas.html` |
| `reservas.confirmar` | PATCH | `/api/v1/reservas/:id/confirmacion` | reservas:cambiar_estado | `reservas.fetch.js#confirmar` | `Management_Dashboard/reservas.html` |
| `reservas.actualizar` | PUT | `/api/v1/reservas/:id` | reservas:editar | `reservas.fetch.js#actualizar` | `Management_Dashboard/reservas.html` |
| `reservas.cancelar` | PATCH | `/api/v1/reservas/:id/cancelacion` | reservas:cambiar_estado | `reservas.fetch.js#cancelar` | `Management_Dashboard/reservas.html`, `Personal_Dashboard/reservas.html` |
| `reservas.descargarInforme` | GET | `/api/v1/reservas/:id/informe.pdf` | reservas:ver | `reservas.fetch.js#descargarInforme` | `Management_Dashboard/reservas.html`, `Personal_Dashboard/reservas.html`, `Worker_Dashboard/reservas.html` |
| `reservas.enviarVoucher` | POST | `/api/v1/reservas/:id/voucher/envio` | reservas:ver | `reservas.fetch.js#enviarVoucher` | `Management_Dashboard/reservas.html` |
| `pasajeros.crear` | POST | `/api/v1/pasajeros` | PUBLIC* | `pasajeros.fetch.js#crear` | `Management_Dashboard/reservas.html` |
| `pasajeros.listar` | GET | `/api/v1/pasajeros` | PUBLIC* | `pasajeros.fetch.js#listar` | `Management_Dashboard/reservas.html` |
| `pasajeros.obtener` | GET | `/api/v1/pasajeros/:id` | PUBLIC* | `pasajeros.fetch.js#obtener` | `Management_Dashboard/reservas.html` |
| `pasajeros.actualizar` | PUT | `/api/v1/pasajeros/:id` | PUBLIC* | `pasajeros.fetch.js#actualizar` | `Management_Dashboard/reservas.html` |
| `pasajeros.eliminar` | DELETE | `/api/v1/pasajeros/:id` | PUBLIC* | `pasajeros.fetch.js#eliminar` | `Management_Dashboard/reservas.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`pasajeros.fetch.js`, `reservas.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Personal_Dashboard/reservar.html`, `HTML/Personal_Dashboard/reservas.html`, `HTML/Personal_Dashboard/index.html`, `HTML/Management_Dashboard/reservas.html`, `HTML/Management_Dashboard/index.html`, `HTML/Worker_Dashboard/reservas.html`, `HTML/Main/paquete-detalle.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- El paso de clima nunca bloquea la reserva: si falla, el cliente puede seguir.
- El cliente solo puede cancelar reservas que aparecen en su propia lista; la cancelación pide motivo y `_confirmar`.
- Los PDF llegan como `blob` desde `http.js` y se descargan con un enlace temporal.

## B.7 Limitaciones y pendientes

- `POST /reservas` toma `id_cliente` del cuerpo; la interfaz envía el id de `clientes.obtenerPropio`, pero el backend no lo cruza con el token.
- Pendiente: ejercitar en vivo el envío final de una reserva desde Personal › Reservar.
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 13 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
