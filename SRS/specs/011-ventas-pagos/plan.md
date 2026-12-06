# Plan de implementación — Ventas y pagos

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `011-ventas-pagos`
- **Rama de feature**: `011-ventas-pagos`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/011-ventas-pagos/spec.md`

## Resumen

Formaliza el cobro de las reservas confirmadas: registra la venta, los pagos y abonos con diferentes métodos, emite comprobantes y permite consultar el historial y conciliar la caja. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Registrar una venta asociada a una reserva (Prioridad: P1) · HU-59
- Historia 2 — Registrar pagos y abonos (Prioridad: P1) · HU-60
- Historia 3 — Consultar el historial de ventas (Prioridad: P2) · HU-61
- Historia 4 — Anular una venta (Prioridad: P2) · HU-62

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/011-ventas-pagos/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Venta, Pago) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/011-ventas-pagos/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE registrar ventas sobre reservas confirmadas con monto igual al valor de la reserva y fecha de venta automática. *(RF-VEN-01 · HU-59)*
- **FR-002**: El sistema DEBE impedir ventas de reservas no confirmadas y más de una venta activa por reserva. *(RF-VEN-02 · HU-59)*
- **FR-003**: El sistema DEBE generar un comprobante de pago descargable en PDF. *(RF-VEN-03 · HU-59)*
- **FR-004**: El sistema DEBE registrar pagos y abonos de una venta con método (tarjeta, transferencia o efectivo), valor, referencia y resultado. *(RF-VEN-04 · HU-60)*
- **FR-005**: El sistema DEBE mantener la venta pendiente y mostrar el motivo cuando un pago sea rechazado, permitiendo reintentar con otro método sin duplicar la venta. *(RF-VEN-05 · HU-60)*
- **FR-006**: El sistema DEBE impedir pagos que superen el saldo y marcar la venta como pagada cuando el saldo llegue a cero. *(RF-VEN-06 · HU-60)*
- **FR-007**: El sistema DEBE listar las ventas con fecha, reserva, cliente, monto, saldo, métodos de pago y estado, filtrables por rango de fechas, estado y método. *(RF-VEN-07 · HU-61)*
- **FR-008**: El sistema DEBE mostrar los totales vendido y recaudado del filtro y exportarlo a CSV. *(RF-VEN-08 · HU-61)*
- **FR-009**: El sistema DEBE permitir anular ventas con motivo obligatorio, registrando usuario y fecha. *(RF-VEN-09 · HU-62)*
- **FR-010**: El sistema DEBE registrar el reembolso pendiente cuando la venta anulada tenga pagos aprobados. *(RF-VEN-10 · HU-62)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/ventas` | Registrar una venta asociada a una reserva | HU-59 |
| GET | `/api/v1/ventas/:id/comprobante.pdf` | Listar o consultar comprobante.pdf | HU-59 |
| POST | `/api/v1/ventas/:id/pagos` | Registrar pagos y abonos | HU-60 |
| GET | `/api/v1/ventas?desde&hasta&estado&metodo&formato` | Consultar el historial de ventas | HU-61 |
| PATCH | `/api/v1/ventas/:id/anulacion` | Anular una venta | HU-62 |

## Criterios de éxito

- **SC-001**: Los totales del historial de ventas coinciden con la suma de pagos aprobados en el 100 % de las pruebas.
- **SC-002**: El comprobante se genera en menos de 3 segundos tras confirmar el pago.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `ea1503e` | feat(011): ventas y pagos - solo reservas confirmadas, saldo, anulacion y reembolso |
| `cb12d7a` | feat(011-ventas-pagos): ventas y pagos |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Ventas, pagos, anulación y comprobantes PDF, con consulta del agente.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/ventas-pagos.html` | Administrador | `pages/mgmt-ventas-pagos.page.js` + `core/bind.js` | Lista, modal de creación, Registrar pago, Anular, Comprobante PDF y tabla CRUD de pagos |
| `HTML/Worker_Dashboard/ventas.html` | Agente de viajes | `pages/worker.page.js` | Lista, detalle y comprobante en solo lectura |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-59 Registrar venta | Modal de Gestión › Ventas y pagos | `ventas.crear` |
| HU-60 Registrar pago | Formulario «Registrar pago» y tabla de pagos | `ventas.registrarPago`, `pagos.*` |
| HU-61 Consultar ventas y comprobante | Lista, detalle y PDF; Agente › Ventas | `ventas.listar`, `ventas.obtener`, `ventas.descargarComprobante` |
| HU-62 Anular venta | Formulario «Anular» con `motivo_anulacion` y `_confirmar` | `ventas.anular` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (11 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `ventas.crear` | POST | `/api/v1/ventas` | ventas:crear | `ventas.fetch.js#crear` | `Management_Dashboard/ventas-pagos.html` |
| `ventas.listar` | GET | `/api/v1/ventas` | ventas:ver | `ventas.fetch.js#listar` | `Management_Dashboard/ventas-pagos.html`, `Worker_Dashboard/ventas.html` |
| `ventas.obtener` | GET | `/api/v1/ventas/:id` | ventas:ver | `ventas.fetch.js#obtener` | `Management_Dashboard/ventas-pagos.html`, `Worker_Dashboard/ventas.html` |
| `ventas.registrarPago` | POST | `/api/v1/ventas/:id/pagos` | ventas:crear | `ventas.fetch.js#registrarPago` | `Management_Dashboard/ventas-pagos.html` |
| `ventas.anular` | PATCH | `/api/v1/ventas/:id/anulacion` | ventas:cambiar_estado | `ventas.fetch.js#anular` | `Management_Dashboard/ventas-pagos.html` |
| `ventas.descargarComprobante` | GET | `/api/v1/ventas/:id/comprobante.pdf` | ventas:ver | `ventas.fetch.js#descargarComprobante` | `Management_Dashboard/ventas-pagos.html`, `Worker_Dashboard/ventas.html` |
| `pagos.crear` | POST | `/api/v1/pagos` | PUBLIC* | `pagos.fetch.js#crear` | `Management_Dashboard/ventas-pagos.html` |
| `pagos.listar` | GET | `/api/v1/pagos` | PUBLIC* | `pagos.fetch.js#listar` | `Management_Dashboard/ventas-pagos.html` |
| `pagos.obtener` | GET | `/api/v1/pagos/:id` | PUBLIC* | `pagos.fetch.js#obtener` | `Management_Dashboard/ventas-pagos.html` |
| `pagos.actualizar` | PUT | `/api/v1/pagos/:id` | PUBLIC* | `pagos.fetch.js#actualizar` | `Management_Dashboard/ventas-pagos.html` |
| `pagos.eliminar` | DELETE | `/api/v1/pagos/:id` | PUBLIC* | `pagos.fetch.js#eliminar` | `Management_Dashboard/ventas-pagos.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`pagos.fetch.js`, `ventas.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/ventas-pagos.html`, `HTML/Worker_Dashboard/ventas.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- Los importes se muestran en COP con `core/format.js`.
- Anular exige motivo y la casilla `_confirmar`.

## B.7 Limitaciones y pendientes

- El router genérico `/pagos` responde sin token (G4).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 11 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
