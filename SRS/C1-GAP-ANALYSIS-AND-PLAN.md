# C1 Coverage Gap Analysis and Remediation Plan

**Project:** Agencia de Viajes — Backend  
**Criterion:** C1. Functional coverage of specifications and endpoints within a REST API architecture using Node.js and Express.  
**Date:** 2026-12-01  
**Status:** Analysis and planning only. No application code is changed by this document.

---

## 1. Purpose

This document records the findings from the review of the SRS specifications and the current backend implementation, and defines a practical plan to resolve the C1 coverage issue.

The immediate problem is that the backend currently exposes a generic CRUD API over the database tables rather than the business-specific REST API required by the SRS. Mandatory JWT authentication and authorization are also absent. As a result, none of the 13 specifications reaches full endpoint coverage.

This document is intended to accompany a copied version of the project where the fixes will be implemented.

---

## 2. Scope

- Reviewed SRS specs `001`–`013` in `SRS/specs/*/spec.md`.
- Excluded `014-open-meteo` as requested.
- Reviewed the current API shape in:
  - `BACKEND/src/config/app.js`
  - `BACKEND/src/routes/*.js`
  - `BACKEND/src/controllers/*.js`
  - `BACKEND/src/services/*.js`
  - `BACKEND/src/models/*.js`
  - `BACKEND/src/config/agencia_viajes.sql` (via git)
- Confirmed the reported pattern by sampling `Roles` and `Reservas`:
  - Routes expose only `POST /`, `GET /`, `GET /:id`, `PUT /:id`, `DELETE /:id`.
  - Controllers are thin pass-throughs.
  - Services are table CRUD.
  - No `PATCH`, status, sub-resource, or business-action endpoints exist.

---

## 3. Executive Assessment

The project has the correct broad layered structure (`config`, `controllers`, `middlewares`, `models`, `routes`, `services`, `utils`), and `config/app.js` is imported from `src/index.js`. However, the API layer is not aligned with the SRS.

The main deficiencies are:

1. **No real business endpoints.** The API is a generic CRUD wrapper over the tables.
2. **No authentication or authorization.** There is no JWT login/logout, no auth middleware, and no role/permission enforcement.
3. **No API versioning or spec-aligned routing.** Specs use `/api/v1/...`; the application exposes `/api/...`.
4. **No spec response contract.** Specs require a uniform `{ ok, data, meta, error }` envelope, pagination, filters, and documented error codes. The current controllers return `{ success, message, data }` inconsistently.
5. **Business rules are not enforced in the service layer.** Missing validations include uniqueness, status transitions, capacity/overbooking, contract vigency, ownership, cancellation, anulation, and audit.
6. **Protected entities are physically deleted.** The SRS requires logical inactivation or cancellation/anulation for several entities.
7. **Several required modules have no API at all.** Examples: access management, public package catalog, reservation actions, sales/payment actions, notifications orchestration, reports, and performance indicators.

Current estimated coverage is approximately **4.5/13 (34.6%)**, below the 65% threshold.

---

## 4. Cross-Cutting Gaps

These gaps affect C1 globally and should be resolved before or alongside the domain endpoints.

| Gap | Evidence | Impact |
|---|---|---|
| No API versioning / spec-aligned base paths | `BACKEND/src/config/app.js` mounts `/api/<recurso>`; specs define `/api/v1/...` | Endpoint contracts do not match the SRS. |
| No auth/authz layer | No `jsonwebtoken` or `bcrypt` dependencies in `BACKEND/package.json`; no auth middleware; routes are unprotected | Specs 001–003 and all protected resources cannot meet mandatory JWT/permission requirements. |
| Generic CRUD only, no business endpoints | 32 route files with an identical 5-endpoint scaffold; no PATCH routes found | Missing status transitions, sub-resources, actions, reports, and metrics required by the specs. |
| No uniform spec envelope/pagination/filter contract | Controllers return `{ success, message, data }`; no `meta`, no `ok/error` envelope, no `page/limit/q` handling | List, filter, and report endpoints do not satisfy the SRS/constitution response contract. |
| Physical deletes where the domain requires logical state/anulation | Services issue `DELETE FROM ...`; specs require inactivation/cancel/anulation with history | Violates domain rules for reservas, ventas, contratos, usuarios, roles, and similar entities. |
| No validation or business-rule enforcement | Controllers catch errors and return 500; no request-validation middleware is used; services do not enforce `RN-` rules | Uniqueness, state machines, capacity/overbooking, contract vigency, ownership, and similar rules are missing. |
| Missing modules not represented as API resources | No auth routes; no catalog, reports, indicators, or performance endpoints; notifications are CRUD tables only | Specs 003, 004 catalog, 010, 011 reports, 012, and 013 have no API coverage. |

---

## 5. Per-Spec Gap Analysis

### 001 — Roles y permisos

**Spec:** `SRS/specs/001-roles-permisos/spec.md`

**Current files:** `RolesRoutes.js`, `RolesController.js`, `RolesServices.js`, `Roles.js`, `Permisos*`, `Modulos*`. Mounted as `/api/roles`, `/api/permisos`, `/api/modulos`.

**Required by spec:**

```text
POST   /roles
PUT    /roles/:id
GET    /roles?page&limit&q&estado
PATCH  /roles/:id/estado
GET    /roles/:id
POST   /roles/:id/modulos
GET    /roles/:id/modulos
DELETE /roles/:id/modulos/:idModulo
```

**Missing / structural changes:**

- `RolesRoutes.js`: add `PATCH /:id/estado`; add sub-resources `/:id/modulos` (GET/POST) and `/:id/modulos/:idModulo` (DELETE). Remove or replace physical `DELETE /:id` with logical state handling or restrict per the business rules.
- `RolesController` / `RolesServices`: implement list filters and pagination (`q`, `estado`, `page`, `limit`); detail including module/permission/user summary; role-base protections; case-insensitive duplicate-name check; inactivation guard (active users/base role); module assignment upsert; last-module removal guard; admin-protected module guard.
- `Permisos*` / `Modulos*`: should not be exposed only as generic CRUD. The API needs role-module assignment and permission enforcement through authz middleware. `Modulos` is likely a fixed, read-mostly catalog.
- **Model/DB alignment:** the current `roles` table lacks `es_base` and `created_at`; `permisos` lacks `estado_permiso`. Confirm the actual SQL shape before defining DTOs.

---

### 002 — Gestión de usuarios

**Spec:** `SRS/specs/002-gestion-usuarios/spec.md`

**Current files:** `Usuarios*`, mounted at `/api/usuarios`. Also `TokensRecuperacion*` and `TokensRevocados*` exist as generic CRUD.

**Required by spec:**

```text
POST   /usuarios
GET    /usuarios?page&limit&q&estado&rol
GET    /usuarios/:id
PUT    /usuarios/:id
PATCH  /usuarios/:id/estado
GET    /reportes/usuarios?rol&estado&formato
```

**Missing / structural changes:**

- `UsuariosRoutes.js`: add `PATCH /:id/estado`; add the report endpoint through a separate report route/controller, not generic CRUD. Do not expose password/token tables as public CRUD.
- `UsuariosController` / `UsuariosServices`: create with password hash/bcrypt, unique email, and active-role validation; list/search/filter/paginate; edit only allowed fields and reject email changes; detail must omit password/hash; status change requires an observation and must block inactivating the last active administrator; report with totals and CSV/PDF export.
- `TokensRecuperacionRoutes` / `TokensRevocados*`: remove from the public API or lock them down heavily. They are internal auth support, not business CRUD resources.
- **Auth dependency:** must integrate with spec 003 JWT/roles.

---

### 003 — Gestión de acceso

**Spec:** `SRS/specs/003-gestion-acceso/spec.md`

**Current files:** no `Auth*` routes/controllers/services. `app.js` has no auth endpoints. `TokensRecuperacion*` and `TokensRevocados*` exist as CRUD tables only.

**Required by spec:**

```text
POST /auth/login
POST /auth/logout
POST /auth/recuperar
POST /auth/restablecer
POST /auth/registro
```

**Missing / structural changes:**

- **New API surface required:** create `AuthRoutes.js`, `AuthController.js`, and `AuthService.js` (or equivalent), mounted under `/api/v1/auth`.
- Implement JWT issuance/verification, login lockout, generic error messages, inactive/blocked account handling, logout/token revocation, password-recovery token one-time/30-minute flow, reset with password policy, and client self-registration that creates the user, cliente record, and data authorization.
- Add auth middleware (`verificarToken`) and permission middleware (`autorizarPermiso`) and apply them across protected routes.
- Remove public CRUD exposure for `tokens-recuperacion` and `tokens-revocados`; manage them internally.

---

### 004 — Paquetes turísticos

**Spec:** `SRS/specs/004-paquetes-turisticos/spec.md`

**Current files:** `PaquetesTuristicos*`, `ServiciosPaquete*`, mounted at `/api/paquetes-turisticos` and `/api/servicios-paquete`.

**Required by spec:**

```text
POST   /paquetes
GET    /paquetes?page&limit&estado
GET    /paquetes?q
GET    /paquetes/:id
PUT    /paquetes/:id
PATCH  /paquetes/:id/estado
POST   /paquetes/:id/servicios
DELETE /paquetes/:id/servicios/:idServicio
GET    /catalogo/paquetes?destino&tipo&desde&hasta&precioMax
GET    /catalogo/paquetes/:id
```

**Missing / structural changes:**

- `PaquetesTuristicosRoutes.js`: add `PATCH /:id/estado`; add the nested services sub-resource; add catalog routes as public endpoints in a separate router/controller or as explicitly public endpoints. Support `q`, `estado`, and pagination.
- `PaquetesTuristicosController` / `PaquetesTuristicosServices`: enforce validation (name/HTML, dates, price, capacity), draft default, unique name, capacity not below reserved places, publishing requires a service and an active itinerary, inactivation blocked by future confirmed reservations, public catalog filters (destino, tipo, fechas, precioMax), only published/vigent/available packages in the catalog, and agotado behavior.
- `ServiciosPaquete*`: should be a sub-resource of paquete. Create/delete must validate provider active and contract vigent in the package dates. Deleting the last service from a published package must be blocked. Generic standalone CRUD is insufficient and risky.
- **Model/DB alignment:** spec fields include `destino_principal`, `tipo_destino`, and `precio_base`. Confirm the SQL columns match. API DTOs must be explicit.

---

### 005 — Itinerarios

**Spec:** `SRS/specs/005-itinerarios/spec.md`

**Current files:** `Itinerarios*`, `ActividadesItinerario*`.

**Required by spec:**

```text
POST   /paquetes/:id/itinerarios
GET    /itinerarios?page&limit&paquete&estado
GET    /itinerarios?q
PUT    /itinerarios/:id
GET    /itinerarios/:id
PATCH  /itinerarios/:id/estado
POST   /itinerarios/:id/actividades
PUT    /actividades-itinerario/:id
DELETE /actividades-itinerario/:id
```

**Missing / structural changes:**

- `ItinerariosRoutes.js`: add nested create under paquetes; add `PATCH /:id/estado`; support filters, pagination, and `q`. Detail must include day-grouped activities.
- `ActividadesItinerarioRoutes.js`: keep as sub-resource support; add POST under itinerario; enforce day/hour overlap and duration validations. DELETE should be logical or carefully defined; the spec requires activity update/delete.
- `ItinerariosServices`: validate date range within the package, duration matching dates, at least one activity for activation, all days covered for activation, and handling for inactivating the only active itinerary of a published package. Client visibility is limited to active itineraries of published packages.
- **Cross-resource dependency:** paquetes and optional `servicio-proveedor` reference.

---

### 006 — Proveedores

**Spec:** `SRS/specs/006-proveedores/spec.md`

**Current files:** `Proveedores*`, `ServiciosProveedor*`.

**Required by spec:**

```text
POST   /proveedores
GET    /proveedores?page&limit&q&tipo&estado
GET    /proveedores/:id
PUT    /proveedores/:id
PATCH  /proveedores/:id/estado
GET    /proveedores/:id/servicios
POST   /proveedores/:id/servicios
PUT    /servicios-proveedor/:id
GET    /proveedores?tipo=transporte&contrato=vigente|no_vigente
```

**Missing / structural changes:**

- `ProveedoresRoutes.js`: add `PATCH /:id/estado`, nested `/:id/servicios` GET/POST, query filters including contract status for the transport use case. Remove physical DELETE or convert it to logical inactivation.
- `ProveedoresController` / `ProveedoresServices`: NIT uniqueness, required-field validation, detail including servicios/contratos/transportes, inactivation blocked by published-package services or future transport schedules, contract-state filter.
- `ServiciosProveedor*`: expose as a provider sub-resource; support edit/inactivate; only active services of active providers should be available for package assignment.

---

### 007 — Contratos con proveedores

**Spec:** `SRS/specs/007-contratos/spec.md`

**Current files:** `Contratos*`, `Otrosies*`, `AlertasContrato*`.

**Required by spec:**

```text
POST /contratos
GET  /contratos?page&limit&proveedor&estado&desde&hasta
GET  /contratos/:id
PUT  /contratos/:id
POST /contratos/:id/otrosies
GET  /contratos/por-vencer?dias=30
```

**Missing / structural changes:**

- `ContratosRoutes.js`: add `GET /por-vencer` before `/:id`; add nested `POST /:id/otrosies`; add filters/pagination. Ensure state is calculated from dates/latest otrosí, not just stored.
- `ContratosController` / `ContratosServices`: validate dates/conditions, prevent overlapping active contracts per provider, handle files/documents if PDF is supported, include otrosies/alerts in detail, allow otrosí only on non-finalized contracts, recalculate vigency, and audit changes.
- `OtrosiesRoutes.js`: should be primarily nested under contrato. Standalone generic CRUD is not the spec contract.
- `AlertasContrato*`: not just a CRUD table; needs generation/query for expiring contracts and affected packages. Consider a service/scheduled job plus a query endpoint.

---

### 008 — Transporte

**Spec:** `SRS/specs/008-transporte/spec.md`

**Current files:** `Transportes*`, `ProgramacionesTransporte*`.

**Required by spec:**

```text
POST   /transportes
GET    /transportes?page&limit&tipo&disponibilidad&proveedor&paquete
GET    /transportes/:id
PUT    /transportes/:id
DELETE /transportes/:id
POST   /paquetes/:id/transportes
GET    /paquetes/:id/transportes
```

The spec also requires the provider contract validation view through:

```text
GET /proveedores?tipo=transporte&contrato=vigente|no_vigente
```

**Missing / structural changes:**

- `TransportesRoutes.js`: filters by tipo, disponibilidad, proveedor, and paquete; DELETE becomes logical inactivation with a future-programming guard; detail includes programaciones.
- `TransportesController` / `TransportesServices`: provider must be active and of type transporte/aerolínea with a contract in execution; placa unique per provider; capacity cannot go below assigned future places; maintenance affects future schedules.
- `ProgramacionesTransporte*`: expose as a package sub-resource and/or through transport detail; validate no time overlap, within provider contract, places <= capacity, and compatible dates. Generic CRUD is insufficient.
- **Cross-resource:** add contract-state check endpoint/filter on proveedores.

---

### 009 — Reservas

**Spec:** `SRS/specs/009-reservas/spec.md`

**Current files:** `Reservas*`, `Pasajeros*`.

**Required by spec:**

```text
POST  /reservas
GET   /catalogo/paquetes/:id/disponibilidad
GET   /reservas?page&limit&desde&hasta&estado&destino&proveedor&cliente
GET   /reservas/:id
POST  /reservas/:id/voucher/envio
PATCH /reservas/:id/confirmacion
PUT   /reservas/:id
PATCH /reservas/:id/cancelacion
GET   /clientes/me/reservas
GET   /reservas/:id/informe.pdf
```

**Missing / structural changes:**

- `ReservasRoutes.js`: add confirmation/cancellation PATCH actions, voucher resend, informe PDF, panel filters, and ownership-aware client endpoints. Remove physical DELETE.
- `ReservasController` / `ReservasServices`: transactional creation with place validation (package and transport), server-side total calculation, passenger validation, main-passenger autofill support, confirm/cancel/modify state machine, place release on cancel, overbooking prevention, recent-change markers, voucher/informe generation, and client-only access to own reservas.
- `Pasajeros*`: should be managed as part of reserva creation/update or as a nested sub-resource. Enforce unique document per reserva and at least one principal passenger.
- **New endpoints:** `clientes/me/reservas`, catalog availability, voucher envio, and informe PDF. These require new routes/controllers or careful placement.

---

### 010 — Notificaciones

**Spec:** `SRS/specs/010-notificaciones/spec.md`

**Current files:** `ConfiguracionNotificaciones*`, `PlantillasNotificacion*`, `EnviosNotificacion*`.

**Required by spec:**

```text
GET  /notificaciones/configuracion
PUT  /notificaciones/configuracion
PUT  /plantillas-notificacion/:tipo
GET  /envios-notificacion?estado&tipo
POST /envios-notificacion/:id/reenvio
```

The spec also requires internal/service triggers on reservation confirmation/change/cancel and scheduled reminders.

**Missing / structural changes:**

- Replace generic CRUD with spec-shaped endpoints. `ConfiguracionNotificacionesRoutes.js` should expose GET/PUT singleton/config, not arbitrary CRUD by id.
- `PlantillasNotificacionRoutes.js` should update by `:tipo` and validate allowed template variables. Generic DELETE/POST should not be the primary contract.
- `EnviosNotificacionRoutes.js` should list/filter and expose `POST /:id/reenvio`. Manual generic create/delete should not be public API.
- **Service layer:** add a notification dispatcher/service, event hooks from reserva confirm/cancel/modify, a scheduled reminder job, retry/failure logging, and PDF voucher attachment support. Current CRUD tables provide no behavior.

---

### 011 — Ventas y pagos

**Spec:** `SRS/specs/011-ventas-pagos/spec.md`

**Current files:** `Ventas*`, `Pagos*`.

**Required by spec:**

```text
POST  /ventas
GET   /ventas/:id/comprobante.pdf
POST  /ventas/:id/pagos
GET   /ventas?desde&hasta&estado&metodo&formato
PATCH /ventas/:id/anulacion
```

**Missing / structural changes:**

- `VentasRoutes.js`: add comprobante PDF, nested pagos POST, history filters/export, and `PATCH /:id/anulacion`. Remove physical DELETE.
- `VentasController` / `VentasServices`: create only for a confirmed reserva, one active sale per reserva, calculated monto/saldo, anulacion with mandatory reason/audit, refund pending when approved payments exist, totals for filtered history, and CSV export.
- `Pagos*`: should be nested under venta. Validate valor <= saldo, reference required except cash, rejected payments keep the sale pending, approved payments update saldo, and the sale becomes pagada at zero. No generic standalone CRUD.
- **DB alignment:** the spec includes `saldo`, `resultado`, `motivo_rechazo`, and `comprobante_numero`. Verify SQL columns before implementing.

---

### 012 — Relación con clientes / CRM

**Spec:** `SRS/specs/012-crm-clientes/spec.md`

**Current files:** `Clientes*`, `Interacciones*`, `CategoriasInteres*`, `ClienteCategorias*`, `PQR*`.

**Required by spec:**

```text
POST  /clientes
GET   /clientes?q
GET   /clientes?categoria
GET   /clientes/:id
PUT   /clientes/:id
PUT   /clientes/me
POST  /clientes/:id/interacciones
GET   /categorias-interes
POST  /categorias-interes
PUT   /clientes/:id/categorias
GET   /clientes/:id/historial
POST  /pqr
GET   /clientes/me/pqr
GET   /pqr?estado
PATCH /pqr/:id/respuesta
PATCH /pqr/:id/cierre
```

**Missing / structural changes:**

- `ClientesRoutes.js`: add `/me`, search by `q`, `/:id/interacciones`, `/:id/categorias`, `/:id/historial`, and `/me/pqr` (or place the last one in the PQR controller). Support category filter and export.
- `Interacciones*` and `ClienteCategorias*`: expose as sub-resources/actions, not only generic CRUD.
- `CategoriasInteres*`: keep create/list and add uniqueness/conflict handling. Define deletion semantics carefully.
- `PQRRoutes.js`: add respuesta/cierre PATCH actions, client-owned listing, radicado generation, 10-day alerting, and response notification. Remove physical DELETE.
- **Services:** ownership checks (`clientes/me`, own PQR/reservas), ficha creation with or without usuario, duplicate-document handling, and history aggregation across reservas, ventas, interacciones, PQR, and encuestas.

---

### 013 — Medición del desempeño

**Spec:** `SRS/specs/013-desempeno/spec.md`

**Current files:** `Encuestas*`, `InformesDesempeno*`, `InformesEnvio*`.

**Required by spec:**

```text
POST  /encuestas
GET   /encuestas/pendientes
GET   /desempeno/retroalimentacion?desde&hasta&paquete&proveedor
PATCH /encuestas/:id/categoria
POST  /desempeno/informes
GET   /desempeno/informes/:id?formato
POST  /desempeno/informes/:id/envio
GET   /reportes/reservas?periodo&desde&hasta&formato
GET   /reportes/proveedores?desde&hasta&formato
GET   /indicadores?periodo
```

**Missing / structural changes:**

- `EncuestasRoutes.js`: add pendientes and categoria PATCH, enforce one response per finalized reserva, and handle anonymous responses without exposing or storing identifiable client data in the response path.
- `InformesDesempeno*` / `InformesEnvio*`: expose under `/desempeno/informes` with generation, format export, and email-send actions. Not plain CRUD.
- **New reporting endpoints:** `/reportes/reservas`, `/reportes/proveedores`, and `/indicadores` require new routes/controllers/services with aggregation queries. These are currently absent.
- **Services:** metric calculations, period comparisons, export formats (PDF/Excel/CSV as specified), low-score highlighting, provider usage, and dashboard indicators.

---

## 6. Remediation Plan

The plan below is organized to build the required API incrementally while keeping the existing layered structure. It assumes the project copy will be used for implementation.

### 6.1 Guiding Principles

1. **Spec-first:** implement endpoints exactly as defined in the SRS/specs, using `/api/v1` as the base.
2. **Layered flow:** `routes → controllers → services → models/DB`. Controllers handle HTTP only; services contain business rules; SQL stays in services/models or a dedicated repository layer if introduced.
3. **Uniform contract:** all responses use the agreed envelope, status codes, pagination, and error format.
4. **Security by default:** every endpoint except public catalog, login, registration, and password recovery requires a valid JWT and the required permission.
5. **Business rules in the server:** validate all input and enforce state machines, capacity, vigency, ownership, and audit rules server-side.
6. **No destructive deletes for protected entities:** use state changes or cancellation/anulation where required by the spec.
7. **Transactional writes:** operations spanning multiple tables use database transactions.
8. **Test each endpoint with success and failure cases:** align tests with acceptance scenarios and `RN-` rules.

### 6.2 Phase 0 — Baseline and Decisions

Before coding:

- [ ] Confirm the API base path: `/api/v1` as required by the specs.
- [ ] Confirm the response envelope: `{ ok, data, meta, error }`, including field names and error codes.
- [ ] Confirm pagination defaults: `page=1`, `limit=10`, maximum 100.
- [ ] Confirm JWT settings: secret, expiry (default 8 h), and claims (user id, role, permissions).
- [ ] Confirm the authoritative database schema and reconcile SQL column names with spec field names.
- [ ] Decide whether to introduce a `repositories` layer or keep SQL inside services.
- [ ] Decide scope for PDF/Excel/CSV generation and email delivery in the copy.
- [ ] Create a compatibility/migration note for the frontend if response envelopes or paths change.

### 6.3 Phase 1 — Cross-Cutting Foundation

**Goal:** establish the API contract, security, validation, and shared infrastructure needed by every module.

- [ ] Add dependencies:
  - `bcrypt` or `bcryptjs`
  - `jsonwebtoken`
  - A validation library (Joi, Zod, or express-validator)
  - Optional export/PDF/mail libraries, justified by specs
- [ ] Add `src/middlewares/autenticacion.js`:
  - `verificarToken`
  - `autorizarPermiso(permiso)`
  - `autorizarRol(...roles)` if useful
- [ ] Add request validation middleware and a shared validation-error format.
- [ ] Standardize responses:
  - Success: `{ ok: true, data, meta? }`
  - Error: `{ ok: false, error: { code, message, details? } }`
- [ ] Add pagination, filtering, and query-parameter helpers.
- [ ] Standardize HTTP codes:
  - 200 OK
  - 201 Created
  - 204 No Content
  - 400 malformed request
  - 401 missing/invalid token
  - 403 missing permission
  - 404 not found
  - 409 business conflict
  - 422 validation error
  - 500 internal error
- [ ] Wire the centralized error middleware and async wrapper into `app.js`.
- [ ] Add audit/bitacora helper for required operations.
- [ ] Add `/api/v1` mounting in `app.js` and plan temporary compatibility aliases only if needed.
- [ ] Protect all business routes by default; explicitly mark public routes.

**Exit criteria:** authentication works end-to-end, permission middleware is reusable, a sample protected endpoint returns correct 401/403, and response envelopes are consistent.

### 6.4 Phase 2 — Access, Users, Roles, and Master Data

**Goal:** implement the security and reference-data APIs required by other modules.

**Spec 003 — Access**

- [ ] Create `AuthRoutes`, `AuthController`, `AuthService`.
- [ ] `POST /auth/login`
- [ ] `POST /auth/logout`
- [ ] `POST /auth/recuperar`
- [ ] `POST /auth/restablecer`
- [ ] `POST /auth/registro`
- [ ] Implement lockout, password policy, token revocation, and password-recovery token lifecycle.
- [ ] Create auth integration tests.

**Spec 001 — Roles and permissions**

- [ ] Add `/roles` filters, detail, and status action.
- [ ] Add role-module assignment and removal endpoints.
- [ ] Add role-base and last-module rules.
- [ ] Enforce permissions on API routes.
- [ ] Add tests for 401/403 and role rules.

**Spec 002 — Users**

- [ ] Add `/usuarios` filters, detail, and status action.
- [ ] Add password hashing and email uniqueness.
- [ ] Add last-admin protection and observation requirement.
- [ ] Add `/reportes/usuarios` with filters and export.
- [ ] Remove public token-table CRUD.

**Spec 006 — Providers**

- [ ] Add provider filters, status action, and nested services.
- [ ] Add NIT uniqueness and inactivation guards.
- [ ] Add contract-state filter used by transport.

**Spec 007 — Contracts**

- [ ] Add contract filters, detail, otrosí, and expiring-contract query.
- [ ] Add overlap protection. Add contract-state calculation.
- [ ] Add tests for overlapping contracts and finalized-contract otrosí.

**Exit criteria:** security modules cover all their spec endpoints, and providers/contracts expose the master data needed by packages, transport, and reservations.

### 6.5 Phase 3 — Packages, Itineraries, and Transport

**Goal:** implement the product catalog and operational scheduling APIs.

**Spec 004 — Packages**

- [ ] Add package filters/search/detail and status action.
- [ ] Add nested service association/removal.
- [ ] Add public catalog list/detail.
- [ ] Enforce publish rules, capacity guard, and catalog visibility.
- [ ] Add tests for publish/inactivate/capacity/catalog.

**Spec 005 — Itineraries**

- [ ] Add nested itinerary creation under packages.
- [ ] Add itinerary filters/search/detail and status action.
- [ ] Add activity create/update/delete with overlap validation.
- [ ] Enforce duration/date/activation rules.
- [ ] Add tests for overlap, out-of-range days, and activation.

**Spec 008 — Transport**

- [ ] Add transport filters/detail/update/logical delete.
- [ ] Add nested transport scheduling under packages.
- [ ] Add overlap/capacity/contract validation.
- [ ] Add tests for provider contract, overlap, and inactivation guards.

**Exit criteria:** admins can create a complete package with services, itineraries, and transport; clients can see only valid published catalog entries.

### 6.6 Phase 4 — Reservations, Notifications, and Sales/Payments

**Goal:** implement the core commercial lifecycle.

**Spec 009 — Reservations**

- [ ] Add transactional reserva creation with passenger handling.
- [ ] Add catalog availability endpoint.
- [ ] Add reservation panel filters and detail.
- [ ] Add confirm, modify, cancel, voucher resend, and PDF report endpoints.
- [ ] Add `clientes/me/reservas`.
- [ ] Enforce overbooking prevention and ownership.
- [ ] Add tests for capacity, confirmation, cancellation, and ownership.

**Spec 010 — Notifications**

- [ ] Replace CRUD with configuration GET/PUT and template update by `:tipo`.
- [ ] Add dispatch service triggered by reservation events.
- [ ] Add scheduled reminder job and retry logging.
- [ ] Add envios list/filter and resend endpoint.
- [ ] Add tests for template-variable validation, retries, and event triggers.

**Spec 011 — Sales and payments**

- [ ] Add sale creation from confirmed reservations.
- [ ] Add nested payment/abono creation and saldo logic.
- [ ] Add sale history filters, totals, and CSV export.
- [ ] Add comprobante PDF and anulacion endpoints.
- [ ] Add tests for saldo, rejected payments, anulation, and export.

**Exit criteria:** a confirmed reservation can generate a sale, receive payments, produce a receipt, and trigger notifications; cancellation releases capacity and is reflected in the audit trail.

### 6.7 Phase 5 — CRM and Performance

**Goal:** complete the customer history and reporting layer.

**Spec 012 — CRM**

- [ ] Add client search/filter, self-profile, and detail.
- [ ] Add interactions sub-resource.
- [ ] Add category assignment and category filter/export.
- [ ] Add client history aggregation.
- [ ] Add PQR creation, own-PQR listing, response, and closure.
- [ ] Add tests for ownership, duplicate documents, PQR states, and alerts.

**Spec 013 — Performance**

- [ ] Add survey creation, pending surveys, category assignment, and anonymous handling.
- [ ] Add feedback analysis endpoint.
- [ ] Add custom report creation/detail/export/send.
- [ ] Add reservation and provider report endpoints.
- [ ] Add indicators endpoint.
- [ ] Add tests for one-survey-per-reservation, anonymity, exports, and zero-data periods.

**Exit criteria:** all remaining spec endpoints exist and the reporting layer can answer the SRS success criteria.

### 6.8 Phase 6 — Hardening and Evidence

- [ ] Run a spec-to-route traceability review.
  - Build a table mapping `RF-`/`HU-` to routes, controllers, services, and tests.
- [ ] Add end-to-end/API tests for every acceptance scenario.
- [ ] Add negative tests for business rules: 400, 401, 403, 404, 409, 422, 500.
- [ ] Verify no physical delete remains for protected entities.
- [ ] Verify all list endpoints support pagination, filters, and `meta`.
- [ ] Verify audit/bitacora for sensitive changes.
- [ ] Update README/API documentation and Postman/Insomnia collection.
- [ ] Add seed data that covers every module and role.
- [ ] Perform a final C1 coverage scoring pass against all 13 specs.

---

## 7. Endpoint Implementation Checklist by Spec

Use this as the working backlog. “Current” describes the existing API; “Target” is the spec-aligned API.

| Spec | Target endpoints | Current state | Main work |
|---|---|---|---|
| 001 Roles | `POST /roles`, `PUT /roles/:id`, `GET /roles`, `PATCH /roles/:id/estado`, `GET /roles/:id`, `POST/GET /roles/:id/modulos`, `DELETE /roles/:id/modulos/:idModulo` | Generic CRUD only | Add status, sub-resources, filters, role rules, authz |
| 002 Users | `POST/GET /usuarios`, `GET/PUT /usuarios/:id`, `PATCH /usuarios/:id/estado`, `GET /reportes/usuarios` | Generic CRUD only | Add status, report, password hashing, filters, last-admin rule |
| 003 Access | `POST /auth/login`, `/logout`, `/recuperar`, `/restablecer`, `/registro` | None | New auth module, JWT, lockout, recovery, registration |
| 004 Packages | Package CRUD/filter/search/detail, `PATCH /paquetes/:id/estado`, nested services, public catalog | Generic CRUD only | Status rules, nested services, catalog, publish/capacity guards |
| 005 Itineraries | Nested itineraries under packages, CRUD/filter/search/detail, `PATCH /estado`, nested activities | Generic CRUD only | Nested create, activity overlap, date/activation rules |
| 006 Providers | Provider CRUD/filter/detail, `PATCH /estado`, nested services, contract filter | Generic CRUD only | NIT rules, inactivation guards, contract-state filter |
| 007 Contracts | Contract CRUD/filter/detail, `POST /:id/otrosies`, `GET /por-vencer` | Generic CRUD only | Overlap rule, otrosí rules, state calculation, alerts |
| 008 Transport | Transport CRUD/filter/detail/logical delete, package transport scheduling | Generic CRUD only | Contract/capacity/overlap rules, nested scheduling |
| 009 Reservations | Create, availability, panel filters, detail, confirm/cancel/modify, voucher, PDF, own reservations | Generic CRUD only | Transactions, capacity, lifecycle, ownership, documents |
| 010 Notifications | Config GET/PUT, template update by type, envios list, resend, event triggers | Generic CRUD only | Config singleton, templates, dispatcher, retries, scheduled reminders |
| 011 Sales/Payments | Sale create, receipt PDF, nested payments, history/export, anulacion | Generic CRUD only | Sale/payment state rules, saldo, refund, totals |
| 012 CRM | Client CRUD/search/profile, interactions, categories, history, PQR create/respond/close | Generic CRUD only | Sub-resources, aggregation, ownership, PQR lifecycle |
| 013 Performance | Surveys, feedback analysis, custom reports, reservation/provider reports, indicators | Generic CRUD only | Survey rules, analytics queries, exports, indicators |

---

## 8. File-Level Change Map

| File group | Planned change |
|---|---|
| `BACKEND/src/config/app.js` | Mount `/api/v1` routers; add auth, catalog, reports, indicators, performance, and notification configuration routers; protect business routes; wire auth/validation/error middleware. |
| `BACKEND/src/routes/*Routes.js` | Replace CRUD-only definitions with spec endpoints; add PATCH actions, nested sub-resources, query filters, report/export endpoints; remove unsafe physical DELETEs. |
| `BACKEND/src/controllers/*Controller.js` | Add handlers per business action; parse/validate query params; return the spec-consistent response envelope; map domain errors to appropriate HTTP codes. |
| `BACKEND/src/services/*Services.js` | Implement business rules, state machines, transactions, and aggregations; remove direct deletes for protected entities; add ownership and permission-aware queries. |
| `BACKEND/src/models/*.js` | Align fields with the SRS/SQL contract; add audit/computed/DTO fields where needed; avoid exposing sensitive fields such as `contrasena_hash`. |
| `BACKEND/src/middlewares/*` | Add JWT authentication, permission guard, request validation, optional upload/PDF handling, and consistent error-handling integration. |
| `BACKEND/package.json` | Add required dependencies: `bcrypt`/`bcryptjs`, `jsonwebtoken`, validation library; add export/PDF/mail libraries only as justified by the specs. |
| `BACKEND/src/config/agencia_viajes.sql` | Reconcile with spec fields; add missing columns/tables/indexes if required; keep migrations documented. |

---

## 9. Data Model Alignment to Verify

Before implementing endpoints, verify and align these spec-level fields with the database:

- `roles`: `es_base`, `created_at`
- `permisos`: `puede_ver`, `puede_crear`, `puede_editar`, `puede_cambiar_estado`, `estado_permiso`, unique `(id_rol, id_modulo)`
- `usuarios`: `observacion`, `ultimo_acceso`, state values and password hash handling
- `proveedores`: NIT/RNT fields and state
- `contratos` / `otrosies`: calculated state, `valor_pactado`, `documento_url`
- `paquetes_turisticos`: `destino_principal`, `tipo_destino`, `precio_base`, dates, capacity, state
- `servicios_paquete`: provider service reference, included price
- `itinerarios` / `actividades_itinerario`: duration/date consistency, day/time fields
- `transportes` / `programaciones_transporte`: availability, capacity, schedule overlap
- `reservas` / `pasajeros`: code, state, total, documentation flag, cancellation reason, main passenger
- `ventas` / `pagos`: saldo, payment result/rejection reason, receipt number
- `pqr`: radicado, state, response dates
- `encuestas`: anonymity, aspect ratings, category
- `informes_desempeno` / `informes_envio`: report/export/send metadata
- `bitacora`: audit coverage for required sensitive actions

If the current SQL already contains these fields under different names, add a mapping layer/DTO rather than changing the API contract.

---

## 10. Testing and Acceptance Strategy

### 10.1 Required Test Types

- **Contract tests:** each endpoint returns the expected envelope and status code.
- **Authorization tests:** missing/invalid token → 401; insufficient permission → 403.
- **Validation tests:** invalid input → 422; malformed input → 400.
- **Business-rule tests:** each `RN-` has at least one pass case and one rejection case.
- **State-machine tests:** valid and invalid transitions for roles, users, packages, itineraries, reservations, sales, and PQR.
- **Transaction tests:** package reservations, payments, role-module assignments, and multi-table writes.
- **Ownership tests:** clients can only access their own reservations, PQR, payments, and reports.
- **Export tests:** CSV/PDF/Excel endpoints produce the expected content and headers.
- **Regression tests:** existing CRUD behavior that remains valid still works.

### 10.2 Concrete Acceptance Checks

- [ ] All 13 specs have their complete target endpoint list implemented.
- [ ] No spec relies on generic CRUD to satisfy a business action.
- [ ] Every protected endpoint rejects unauthenticated requests.
- [ ] Every permission-sensitive endpoint rejects unauthorized roles.
- [ ] No physical DELETE is exposed for entities with history or business rules.
- [ ] Every list endpoint supports pagination and declared filters.
- [ ] Overbooking is impossible in reservation tests.
- [ ] Published catalog never exposes draft/inactive/expired/agotado packages for reservation.
- [ ] Sales cannot be created for unconfirmed reservations.
- [ ] Payments cannot exceed the sale balance.
- [ ] Cancellation releases capacity and is audit-logged.
- [ ] PQR and survey rules are enforced.
- [ ] Reports and indicators return correct totals for empty and populated periods.

---

## 11. Suggested Implementation Order and Dependencies

```text
Phase 0: decisions and schema alignment
    |
Phase 1: auth, permissions, response contract, validation, errors
    |
Phase 2: roles, users, access, providers, contracts
    |
Phase 3: packages, itineraries, transport
    |
Phase 4: reservations -> notifications -> sales/payments
    |
Phase 5: CRM and performance/reporting
    |
Phase 6: full spec traceability, tests, documentation
```

Dependency notes:

- Reservations depend on packages, transport, and clients.
- Notifications depend on reservations.
- Sales/payments depend on reservations.
- Performance depends on reservations and sales.
- CRM depends on users and reservations.
- Auth/permissions are a prerequisite for every protected module.

---

## 12. Risks and Decisions to Confirm

| Risk / decision | Impact | Recommended action |
|---|---|---|
| Changing paths from `/api` to `/api/v1` breaks clients | Frontend/API consumers may fail | Introduce versioned paths and document compatibility; keep aliases temporarily if needed. |
| Changing the response envelope breaks the frontend | Existing UI may parse `success`/`message` | Add an adapter or update the frontend copy; document the new contract. |
| Database schema differs from the SRS | Endpoint DTOs may diverge | Reconcile schema first; use mapping/DTOs if renaming is risky. |
| PDF/Excel/email scope may be large | Can delay core coverage | Implement core JSON endpoints first; add export/mail as isolated services. |
| Auth is a large cross-cutting change | Blocks many specs | Prioritize it in Phase 1 and protect routes incrementally. |
| Business rules may need Product Owner clarification | Ambiguous rules can cause rework | Record clarifications in the spec/SRS before coding. |
| Physical deletes already exist in services | Data loss and audit gaps | Replace with state/anulation logic for protected entities. |

---

## 13. Definition of Done for C1 Remediation

A spec can be considered covered for C1 when:

- [ ] Every endpoint listed in its spec exists under `/api/v1`.
- [ ] Each endpoint uses the correct HTTP method, status codes, and response envelope.
- [ ] Authentication and permission requirements are enforced.
- [ ] Input validation and business rules are implemented server-side.
- [ ] Multi-table operations use transactions where required.
- [ ] Protected entities are not physically deleted.
- [ ] Pagination, filters, and search parameters are supported where specified.
- [ ] Exports, PDFs, and notifications work where specified.
- [ ] Acceptance scenarios have automated tests (success and failure cases).
- [ ] The endpoint-to-`HU-`/`RF-` traceability table is complete.
- [ ] README/API docs and the Postman/Insomnia collection are updated.
- [ ] Seed data covers the module and roles used in the tests.

---

## 14. Final Notes

The fastest path to improving C1 is not to rewrite every service at once, but to:

1. Establish the API contract and security foundation.
2. Add the missing business endpoints to each router/controller/service.
3. Enforce the business rules inside those services.
4. Prove coverage with traceability and tests.

The existing layered structure is usable. The primary change is from a **table-oriented CRUD API** to a **domain-oriented REST API** that reflects the workflows in the SRS.
