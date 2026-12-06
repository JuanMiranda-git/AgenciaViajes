# Tours Out Here — Real Frontend Implementation Plan

> **Status:** planning only. No frontend code is written in this phase.
> **Target:** a new `FRONTEND_REAL/` folder. `FRONTEND/` remains the visual/style reference and must not be modified.
> **Backend:** `BACKEND/` is frozen. This plan does not change routes, controllers, services, schema, or seed data.
> **Core rule:** every backend operation must be reachable from the frontend through `fetch`, and every request must live in `HTML/JavaScript_Fetch/`.

---

## 1. Executive summary

This plan builds the production frontend for **Tours Out Here** as a static HTML5 + CSS3 site with a thin JavaScript data layer used only for `fetch` and minimal data binding.

The frontend is derived from the backend, not from an arbitrary page template:

- **Public area:** home, catalog, packages, package detail, about, providers, PQR.
- **Authentication:** login, registration, password recovery, password reset.
- **Management Dashboard (`Administrador`):** full coverage of all **191 backend operations** across 40 route mounts.
- **Personal Dashboard (`Cliente`):** own profile, own reservations, own PQR, surveys, and a reservation flow built only from own-data endpoints.
- **Worker Dashboard (`Agente de viajes`):** read-only operational views plus a clear alert directing any other request to the executive area.
- **No Provider Dashboard:** the backend has no provider user role. Provider records are managed from the Management Dashboard. This follows the user's scope decision and keeps the backend untouched.

The visual system uses the existing **Midnight & Gold** brand direction from `FRONTEND/` as the reference, but the structure and page rhythms are decided by **Hallmark**. Hallmark must be installed before the design phase:

```bash
test -f ~/.agents/skills/hallmark/SKILL.md || npx skills add nutlope/hallmark@hallmark -g -y
```

If the CLI rejects that shorthand, use `npx skills add nutlope/hallmark -g -y`, or place the skill manually at `~/.agents/skills/hallmark/`. Do not start Phase 3 until `~/.agents/skills/hallmark/SKILL.md` exists.

### Deliverables of this plan

1. A verified API contract, including the real base paths and envelopes.
2. A complete page map derived from backend capabilities.
3. A strict folder structure for HTML, CSS, and fetch JavaScript.
4. A complete endpoint-to-wrapper-to-UI matrix for 191 operations.
5. A design workflow that uses Hallmark without violating the three-layer CSS rule.
6. Phased checklists for discovery, scaffolding, design, implementation, QA, and handoff.
7. A definition of done that proves every backend API is consumable from the frontend.

---

## 2. Non-negotiable rules

| ID | Rule | Enforcement |
|---|---|---|
| R1 | Every backend operation is consumable via `fetch`. | Coverage ledger + API console; 191/191. |
| R2 | The frontend is HTML5 + CSS3. No UI framework, no build step, no CSS/JS library. | `package.json` absent in `FRONTEND_REAL`; no CDN links. |
| R3 | JavaScript exists only in `HTML/JavaScript_Fetch/`. | `grep` audit; no inline scripts except `<script type="module" src=...>`. |
| R4 | JavaScript does not implement the graphical interface. | No `style.*`, no animation APIs, no canvas, no JS-driven menus/tabs/modals. |
| R5 | CSS uses only Atoms, Molecules, and Organisms. No Templates, no Pages, no token layer, no base layer. | Folder audit; no `04_templates`, `05_pages`, `tokens`, or `base` directories. |
| R6 | `index.html` links every `.css` file individually, one `<link rel="stylesheet">` per file. | Manifest check: file count equals link count. |
| R7 | HTML pages live in `Login`, `Main`, `Management_Dashboard`, `Personal_Dashboard`, and `Worker_Dashboard`. No extra HTML subfolders unless strictly necessary. | Folder audit. `JavaScript_Fetch/` is the only required exception. |
| R8 | The backend is not modified. | `git`/file audit; no changes under `BACKEND/`. |
| R9 | No Provider Dashboard and no provider login. | No `Provider_Dashboard` folder; no provider route. |
| R10 | Brand reference is `FRONTEND/`; do not modify it. | Copy assets into `FRONTEND_REAL/`; treat the original as read-only. |
| R11 | All user-facing copy is in Spanish. Code identifiers may be English. | Copy review. |
| R12 | Hallmark is used for design decisions and must be installed if missing. | Hallmark check + `docs/design.md`. |
| R13 | No fabricated data, metrics, testimonials, or provider records. | Empty states and real API data only. |
| R14 | Responsive at 320, 375, 414, 768, 1024, and 1440 px. | QA matrix. |
| R15 | WCAG AA contrast, keyboard navigation, visible focus, reduced motion. | A11y checklist. |

### The JavaScript boundary (critical interpretation)

The user's rule is "no JavaScript for the graphical interface; JavaScript only to connect to the backend." In a static site, fetched data still has to reach the DOM. The plan therefore defines a narrow, auditable boundary:

**Allowed in JavaScript**

- `fetch` calls, request construction, headers, query strings, and response normalization.
- Token/session storage, JWT payload decoding, role/permission checks, and redirects.
- Data binding: `textContent`, `document.createElement`, appending/removing rows, setting `data-*` and `aria-*` attributes that reflect fetch state.
- Toggling semantic state attributes such as `data-state="loading|error|empty|ready"` and `data-weather="lluvia"`.
- Creating a temporary `<a download>` for a PDF blob.
- Setting date input `min`/`max` as request preparation.

**Forbidden in JavaScript**

- Any visual styling: `element.style.*`, inline styles, CSS class names chosen by JS to change appearance, color/layout calculations.
- Animations, transitions, `requestAnimationFrame`, `setTimeout`/`setInterval` for visual effects.
- JS-driven dropdowns, tabs, modals, accordions, carousels, or mobile menus. Use CSS (`:hover`, `:focus-within`, `:target`, `<details>`, radio/checkbox patterns).
- Canvas, WebGL, SVG manipulation for decoration, chart libraries, icon libraries.
- `innerHTML` with API data. Use `textContent` and DOM creation to avoid XSS.
- `alert()`, `confirm()`, or `prompt()`. Use inline alerts and CSS-only confirmation panels.

**Audit commands (must return nothing outside allowed cases):**

```bash
grep -R "\.style\." HTML/JavaScript_Fetch
grep -R "requestAnimationFrame\|setInterval\|setTimeout" HTML/JavaScript_Fetch
grep -R "innerHTML" HTML/JavaScript_Fetch
grep -R "fetch(" HTML/JavaScript_Fetch | grep -v "core/http.js"
```

---

## 3. Source of truth and actual API contract

### 3.1 Runtime endpoints

The route inventory was read from the actual code, not from `README.md` or `API.md`, because both documents contain stale paths.

| Item | Actual value |
|---|---|
| Backend entry | `BACKEND/src/index.js` |
| Backend start | `cd BACKEND && npm run dev` |
| Backend port | `APP_PORT`, default `3000` |
| Main API base | `http://localhost:3000/api/v1` |
| Weather API base | `http://localhost:3000/api/weather` |
| Auth header | `Authorization: Bearer <token>` |
| CORS | Enabled globally with `cors()`; the static frontend can call it from another port. |
| Total route mounts | 40 |
| Total backend operations | **191** |

The frontend must use `/api/v1/...` for business resources. `README.md` lists `/api/<resource>` in several places; that is stale and must not be used.

### 3.2 Response envelopes

There are **two** envelopes. The fetch layer must normalize both.

**Main API (`/api/v1/*`) — success**

```json
{
  "ok": true,
  "mensaje": "Texto para el usuario.",
  "data": {},
  "meta": {
    "total": 0,
    "pagina": 1,
    "limite": 50,
    "devueltos": 0,
    "totalPaginas": 0,
    "hayPaginaSiguiente": false,
    "hayPaginaAnterior": false
  }
}
```

`meta` is present only on paginated lists.

**Main API (`/api/v1/*`) — error**

```json
{
  "ok": false,
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Los datos enviados no son validos.",
    "detalles": [{ "campo": "correo", "mensaje": "..." }]
  }
}
```

`detalles` is optional but must be rendered when present.

**Weather API (`/api/weather`) — success**

```json
{
  "success": true,
  "message": "Texto para el usuario.",
  "data": {
    "status": "available",
    "notice": "...",
    "attribution": "...",
    "requested": {},
    "effective": {},
    "forecastAvailability": {},
    "locations": [],
    "daily": [],
    "error": null,
    "cache": {}
  }
}
```

**Weather API (`/api/weather`) — error**

```json
{
  "success": false,
  "message": "Texto para el usuario.",
  "data": {
    "error": {
      "code": "VALIDACION",
      "message": "...",
      "httpStatus": 400,
      "detalles": []
    },
    "attribution": "..."
  }
}
```

The weather module uses `success`/`message`, not `ok`/`mensaje`. A single normalizer in `core/http.js` must hide this difference from page controllers.

### 3.3 Authentication and session

`POST /api/v1/auth/login` returns:

```json
{
  "ok": true,
  "mensaje": "Sesion iniciada correctamente.",
  "data": {
    "token": "<jwt>",
    "usuario": {
      "id_usuario": 1,
      "nombre_completo": "Administrador Principal",
      "correo": "admin@tourmanager.com",
      "rol": "Administrador"
    }
  }
}
```

Important details:

- The login body does **not** return `redireccion` or `permisos`. The UI maps `usuario.rol` to a dashboard.
- Permissions are inside the JWT payload as `permisos: [{ modulo, puede_ver, puede_crear, puede_editar, puede_cambiar_estado }]`.
- The JWT also contains `sub`, `exp`, `jti`, `id_rol`, and `rol`.
- `Administrador` bypasses permission checks on the server. The UI must mirror that: admin sees everything.
- Logout calls `POST /api/v1/auth/logout` with the Bearer token, then clears local storage even if the call fails.
- Store the token and user in `sessionStorage`, not `localStorage`, to reduce persistence on shared machines. There is no refresh token; the session lasts 8 hours.
- On any `401`, clear the session and redirect to `HTML/Login/login.html?motivo=sesion-expirada`.
- Do not log the token, the JWT payload, or the password.

Seed roles:

| `id_rol` | Role name | Dashboard |
|---|---|---|
| 1 | `Administrador` | Management |
| 2 | `Cliente` | Personal |
| 3 | `Agente de viajes` | Worker |

Demo users (password `Demo1234!`):

| Email | Role |
|---|---|
| `admin@tourmanager.com` | Administrador |
| `agente@tourmanager.com` | Agente de viajes |
| `cliente@tourmanager.com` | Cliente |

### 3.4 Backend permissions from the seed

| Module (exact `modulos.ruta`) | Administrador | Cliente | Agente de viajes |
|---|---|---|---|
| `/roles` | ver, crear, editar, cambiar_estado | — | — |
| `usuarios` | ver, crear, editar, cambiar_estado | — | — |
| `auth` | ver, crear, editar, cambiar_estado | ver, crear, editar | ver, crear, editar |
| `/paquetes` | ver, crear, editar, cambiar_estado | ver | ver |
| `/itinerarios` | ver, crear, editar, cambiar_estado | — | ver |
| `proveedores` | ver, crear, editar, cambiar_estado | — | — |
| `contratos` | ver, crear, editar, cambiar_estado | — | — |
| `transportes` | ver, crear, editar, cambiar_estado | — | — |
| `reservas` | ver, crear, editar, cambiar_estado | ver, crear, cambiar_estado | ver, crear, editar, cambiar_estado |
| `notificaciones` | ver, crear, editar, cambiar_estado | — | ver |
| `ventas` | ver, crear, editar, cambiar_estado | ver | ver, crear, editar |
| `clientes` | ver, crear, editar, cambiar_estado | ver, editar | ver, crear, editar |
| `desempeno` | ver, crear, editar, cambiar_estado | ver, crear | ver |

The exact module strings matter. Some routes use a leading slash (`/paquetes`, `/itinerarios`), while others do not (`proveedores`, `reservas`). A UI permission helper must compare the exact string returned by the JWT.

**UI scope is stricter than backend permission.** The Personal Dashboard uses only own-data endpoints even where the Cliente role has broader `ver` permission. The Worker Dashboard is read-only even where the Agente role has write permission. This is intentional and is part of the acceptance criteria.

### 3.5 Contract gaps and mismatches

These were found by reading the actual code. They must be handled in Phase 1 and must not be "fixed" by changing the backend.

| # | Finding | Impact | Decision |
|---|---|---|---|
| G1 | `README.md` documents `/api/<resource>` but `app.js` mounts business routes at `/api/v1/<resource>`. | Wrong base URL if README is followed. | Use `/api/v1` everywhere. |
| G2 | `README.md` and the weather spec document `GET /api/paquetes-turisticos/:id/weather` and `GET /api/itinerarios/:id/weather`, but `app.js` only mounts `GET /api/weather`; no nested weather route exists in the current code. | The nested routes would 404. | Do not build against them. Use `/api/weather` with coordinates. Re-probe in Phase 1; if they become available, add wrappers later. |
| G3 | The weather module uses `{success,message,data}` while the main API uses `{ok,mensaje,data}`. | Two envelopes. | Normalize in `core/http.js`. |
| G4 | Several generic CRUD routers (`servicios-paquete`, `otrosies`, `alertas-contrato`, `programaciones-transporte`, `pasajeros`, `pagos`, `interacciones`, `plantillas-notificacion`, `configuracion-notificaciones`, `informes-envio`, `informes-desempeno`, `modulos`, `permisos`, `bitacora`, `tokens-recuperacion`, `tokens-revocados`) have no `verificarToken` middleware. | They are reachable without a token. | Treat them as admin-only in the UI; never expose them on public pages. Flag as a backend security risk for a future backend task. |
| G5 | There is no public providers endpoint; `GET /api/v1/proveedores` requires `proveedores:ver`. | The public "Proveedores" page cannot list real provider records. | Make the public page informational only. Do not fabricate provider data. Manage real providers in the Management Dashboard. |
| G6 | There is no `/api/v1/usuarios/me`. | Worker/Admin cannot fetch "my own user" through a dedicated endpoint. | Use the session data from login. Admin may use `GET /api/v1/usuarios/:id` with its own `sub`. |
| G7 | Catalog responses include destination names but not latitude/longitude. There is no public destinations endpoint. | Weather needs coordinates. | Use a small frontend coordinate map for the four canonical seed destinations; for any new destination, show "Clima no disponible" until the map is updated or a backend endpoint exists. |
| G8 | `actividades-itinerario` exposes only `PUT /:id` and `DELETE /:id`; there is no list or create route. | Activities cannot be listed directly. | List activities from `GET /api/v1/itinerarios/:id`; create with `POST /api/v1/itinerarios/:id/actividades`; update/delete by activity id. |
| G9 | `servicios-proveedor` exposes only `PUT /:id` and `PATCH /:id/estado`; there is no create/list route. | Provider services cannot be listed directly. | Create with `POST /api/v1/proveedores/:id/servicios`; list with `GET /api/v1/proveedores/:id/servicios`. |
| G10 | `envios-notificacion` exposes only `GET /` and `POST /:id/reenvio`; there is no create route. | Notification sends are server-generated. | Build list + resend only. |
| G11 | Seed packages are dated 2027, beyond the 16-day weather horizon. | Weather for package dates will return `unavailable`. | Render `unavailable` and `forecastAvailability.recommendedCheckDate` gracefully. The home weather demo uses near-term dates. |
| G12 | Cliente has broad `ver` permission on `ventas` and `clientes`, and can call `PATCH /reservas/:id/cancelacion`; list endpoints are not automatically scoped to the caller. | A client could see or act on data outside their own record. | The Personal Dashboard only uses `/clientes/me*` endpoints and only exposes actions for reservation IDs returned by `/clientes/me/reservas`. Document the backend authorization gap. |
| G13 | No file-upload endpoints. | Forms are JSON only. | PDFs are downloads, not uploads. Do not add file inputs. |
| G14 | The Management Dashboard would be enormous if every operation had a bespoke form. | 191 operations. | Purpose-built forms for common workflows plus an admin-only `api-console.html` that can invoke every wrapper. Together they prove 191/191 coverage. |

### 3.6 Phase 1 contract-probe checklist

Run these before writing any frontend code. Record the results in `FRONTEND_REAL/docs/api-contract-notes.md`.

- [ ] Start the backend and confirm `GET http://localhost:3000/api/v1/catalogo/paquetes` returns `{ok:true,...}`.
- [ ] Log in as each demo user and confirm `usuario.rol` and the JWT `permisos` payload.
- [ ] Confirm `GET /api/v1/usuarios` returns `401` without a token and `200` as admin.
- [ ] Confirm `GET /api/v1/servicios-paquete` returns `200` without a token (G4).
- [ ] Confirm `GET /api/v1/clientes/me` returns the correct client as `cliente@tourmanager.com`.
- [ ] Confirm `GET /api/v1/clientes/me/reservas` and `/clientes/me/pqr` return only that client's data.
- [ ] Confirm `GET /api/v1/pqr` is forbidden for `Cliente` and allowed for `Administrador`.
- [ ] Confirm `GET /api/v1/reservas` is allowed for `Agente de viajes` and `Administrador`.
- [ ] Confirm `GET /api/weather?latitude=10.391&longitude=-75.479&forecastDays=3` returns `{success:true,...}`.
- [ ] Confirm `GET /api/paquetes-turisticos/1/weather` is **not** mounted (expected 404) and record it.
- [ ] Confirm `GET /api/itinerarios/1/weather` is **not** mounted (expected 404) and record it.
- [ ] Confirm a PDF endpoint returns a blob, e.g. `GET /api/v1/reservas/1/informe.pdf`.
- [ ] Confirm the weather error envelope with `GET /api/weather?latitude=999&longitude=-75.479`.
- [ ] Confirm `POST /api/v1/auth/login` does not return `redireccion` or `permisos`.
- [ ] Write the findings, including any deviation from this plan, before scaffolding.

---

## 4. Target folder structure

Create a new `FRONTEND_REAL/` at the project root. Do not reuse or modify `FRONTEND/`.

```text
FRONTEND_REAL/
├── index.html                     # public home + canonical CSS manifest
├── README.md                      # how to run, what to test
├── docs/
│   ├── design.md                  # Hallmark decisions (planning artifact)
│   ├── api-contract-notes.md      # Phase 1 probe results
│   ├── endpoint-coverage.md       # 191-operation ledger
│   └── qa-checklist.md            # completed QA evidence
├── tools/
│   └── verify-coverage.mjs        # manual audit: 191 entries + wrapper existence
├── CSS/
│   ├── 01_atoms/
│   │   ├── a01-root.css           # font-face + brand custom properties (Atom, not a token layer)
│   │   ├── a02-typography.css
│   │   ├── a03-buttons.css
│   │   ├── a04-forms.css
│   │   ├── a05-badges.css
│   │   ├── a06-icons.css
│   │   ├── a07-avatars.css
│   │   ├── a08-skeletons.css
│   │   ├── a09-dividers.css
│   │   └── a10-guard.css          # access-gate state, no visual design
│   ├── 02_molecules/
│   │   ├── m01-nav.css
│   │   ├── m02-dropdown.css
│   │   ├── m03-hero.css
│   │   ├── m04-weather-card.css
│   │   ├── m05-package-card.css
│   │   ├── m06-search-filters.css
│   │   ├── m07-form-field.css
│   │   ├── m08-data-table.css
│   │   ├── m09-pagination.css
│   │   ├── m10-alert.css
│   │   ├── m11-modal.css
│   │   ├── m12-tabs.css
│   │   ├── m13-stat-card.css
│   │   ├── m14-empty-state.css
│   │   └── m15-breadcrumb.css
│   └── 03_organisms/
│       ├── o01-site-header.css
│       ├── o02-site-footer.css
│       ├── o03-dashboard-shell.css
│       ├── o04-card-grid.css
│       ├── o05-crud-panel.css
│       ├── o06-auth-panel.css
│       ├── o07-weather-section.css
│       ├── o08-featured-packages.css
│       ├── o09-pqr-section.css
│       ├── o10-dashboard-overview.css
│       ├── o11-itinerary-timeline.css
│       ├── o12-notification-list.css
│       └── o13-api-console.css
├── HTML/
│   ├── Login/
│   │   ├── login.html
│   │   ├── registro.html
│   │   ├── recuperar.html
│   │   └── restablecer.html
│   ├── Main/
│   │   ├── catalogo.html
│   │   ├── paquetes.html
│   │   ├── paquete-detalle.html
│   │   ├── nosotros.html
│   │   ├── proveedores.html
│   │   └── pqr.html
│   ├── Management_Dashboard/
│   │   ├── index.html
│   │   ├── usuarios.html
│   │   ├── roles-permisos.html
│   │   ├── paquetes.html
│   │   ├── itinerarios.html
│   │   ├── proveedores.html
│   │   ├── contratos.html
│   │   ├── transporte.html
│   │   ├── reservas.html
│   │   ├── ventas-pagos.html
│   │   ├── clientes.html
│   │   ├── pqr.html
│   │   ├── notificaciones.html
│   │   ├── desempeno.html
│   │   ├── auditoria.html
│   │   ├── clima.html
│   │   ├── perfil.html
│   │   └── api-console.html
│   ├── Personal_Dashboard/
│   │   ├── index.html
│   │   ├── perfil.html
│   │   ├── reservas.html
│   │   ├── pqr.html
│   │   ├── encuestas.html
│   │   └── reservar.html
│   ├── Worker_Dashboard/
│   │   ├── index.html
│   │   ├── agenda.html
│   │   ├── clientes.html
│   │   ├── reservas.html
│   │   ├── ventas.html
│   │   ├── notificaciones.html
│   │   ├── desempeno.html
│   │   └── perfil.html
│   └── JavaScript_Fetch/
│       ├── core/
│       │   ├── config.js
│       │   ├── http.js
│       │   ├── session.js
│       │   ├── errors.js
│       │   ├── pagination.js
│       │   ├── format.js
│       │   ├── crud.js
│       │   └── weather-places.js
│       ├── auth.fetch.js
│       ├── catalogo.fetch.js
│       ├── weather.fetch.js
│       ├── ... one file per resource group
│       ├── endpoint-manifest.js
│       └── pages/
│           ├── guard-management.page.js
│           ├── guard-personal.page.js
│           ├── guard-worker.page.js
│           ├── login.page.js
│           ├── index.page.js
│           └── ... one controller per HTML page
├── IMG/
│   ├── avion.svg
│   ├── hero.jpg
│   ├── destinos/...
│   └── ...
└── fonts/
    ├── playfair-var.woff2
    ├── playfair-italic-var.woff2
    ├── ebgaramond-var.woff2
    └── ebgaramond-italic-var.woff2
```

### 4.1 Folder-rule justification

- The five HTML page subfolders are exactly the required ones. No extra page subfolders are needed; one HTML file per module inside `Management_Dashboard/` is enough.
- `JavaScript_Fetch/` is required by the user and lives inside `HTML/`.
- `pages/` inside `JavaScript_Fetch/` is strictly necessary to separate reusable fetch wrappers from per-page data binding. It is not an HTML page folder.
- `docs/` is documentation, not a CSS or HTML layer.
- `CSS/` has only `01_atoms`, `02_molecules`, and `03_organisms`. There is no `tokens`, `base`, `04_templates`, or `05_pages` folder.

### 4.2 CSS link manifest rule

`FRONTEND_REAL/index.html` is the canonical manifest. It must contain one `<link rel="stylesheet" href="/CSS/...">` per CSS file, in layer order (atoms, molecules, organisms), with no `@import`, no bundling, and no `<style>` block.

Every other HTML page must reproduce the same block with the same file order. Root-relative paths (`/CSS/...`, `/IMG/...`, `/HTML/...`) are required so the block is identical on every page. That means the site must be served over HTTP, not opened with `file://`.

Verification:

```bash
find CSS -name '*.css' | wc -l
grep -c '<link rel="stylesheet"' index.html
grep -R "@import" CSS || true
grep -R "style=" HTML index.html || true
```

The three counts must match the intended manifest, and the last two commands must return nothing.

### 4.3 Naming conventions

| Kind | Convention | Example |
|---|---|---|
| CSS atoms | `aNN-name.css` | `a03-buttons.css` |
| CSS molecules | `mNN-name.css` | `m04-weather-card.css` |
| CSS organisms | `oNN-name.css` | `o03-dashboard-shell.css` |
| CSS classes | `bloque__elemento--variante` | `m-weather-card__temp--max` |
| HTML pages | lowercase, hyphens | `paquete-detalle.html` |
| Fetch modules | `<resource>.fetch.js` | `reservas.fetch.js` |
| Page controllers | `<page>.page.js` | `reservas.page.js` |
| DOM hooks | `data-role="..."` | `data-role="tabla-reservas"` |
| State hooks | `data-state="..."` | `data-state="loading"` |
| Weather hooks | `data-weather="..."` | `data-weather="lluvia"` |

Classes use Spanish domain words to match the existing reference. Code identifiers may be English.

### 4.4 Asset rules

- Copy the four local font files from `FRONTEND/fonts/` into `FRONTEND_REAL/fonts/`. Do not link to Google Fonts.
- Copy or recreate the brand icon and destination imagery from `FRONTEND/img/`. Prefer the optimized versions.
- Create `IMG/avion.svg` as a transparent vector airplane for the hero. Do not use a copyrighted photo.
- Use `loading="lazy"` and explicit `width`/`height` on non-hero images.
- The hero airplane must be decorative: `alt=""` and `aria-hidden="true"`.
- No external image, icon, or font CDN.

---

## 5. Page map derived from the backend

The plan fixes only the required shell: header, hero, weather interaction, and the role-based dashboards. Everything after the hero on the public home, and the visual rhythm of every page, is decided by Hallmark in Phase 3 and recorded in `docs/design.md`.

### 5.1 Required public shell

**Header** (on every public page):

- Brand icon.
- Text: `Tours Out Here`.
- `Inicio`.
- `Destinos` dropdown:
  - `Catalogo`
  - `Paquetes`
- `Nosotros` dropdown:
  - `Sobre nosotros`
  - `Proveedores`
  - `PQR`
- Session area:
  - Guest: `Iniciar sesion` and `Registrarme`.
  - Authenticated: name, role, `Mi panel`, `Cerrar sesion`.

Use `<details>` for the dropdowns so they work without JavaScript on desktop and mobile. Style the `<summary>` as a nav link. Do not use JS hover handlers.

**Hero** (public home):

- Exact copy: `Viajes increibles a precios creibles`.
- A large airplane image passing through the letters.
- CSS-only flight animation; respect `prefers-reduced-motion`.
- The airplane is decorative and must not be the only carrier of meaning.
- The heading remains real text, selectable and accessible.

**Weather interaction** (public home, after or inside the hero block):

- Destination selector.
- Start and end date inputs. If the user chooses a single day, both inputs carry the same date.
- Weather card from the backend weather API.
- CSS animation for the condition.
- Loading, empty, partial, fallback, unavailable, and error states.

The rest of the home page is Hallmark's decision. It may include featured packages, destination highlights, about, PQR call-to-action, and footer, but it must be driven by real API data and must not invent metrics.

### 5.2 Public pages

| Page | Purpose | Data sources | Notes |
|---|---|---|---|
| `index.html` | Public home | `GET /api/v1/catalogo/paquetes`, `GET /api/weather` | Hero, weather card, featured packages. |
| `HTML/Main/catalogo.html` | Searchable catalog | `GET /api/v1/catalogo/paquetes` | Filters: destination, type, date range, max price. |
| `HTML/Main/paquetes.html` | Curated package list | `GET /api/v1/catalogo/paquetes` | All published packages, card grid. |
| `HTML/Main/paquete-detalle.html` | Package detail | `GET /api/v1/catalogo/paquetes/:id`, `GET /api/v1/catalogo/paquetes/:id/disponibilidad`, `GET /api/weather` | Weather uses destination coordinates and package dates. Reserve CTA. |
| `HTML/Main/nosotros.html` | About the agency | No backend endpoint | Editorial content only. No invented metrics. |
| `HTML/Main/proveedores.html` | Public provider information | No public provider endpoint (G5) | Informational page. Do not list or invent provider records. Link to login for management. |
| `HTML/Main/pqr.html` | PQR entry point | `POST /api/v1/pqr` (authenticated) | Guests see a login/registration prompt. Authenticated clients see the form. |

### 5.3 Authentication pages

| Page | Endpoint | Success behavior |
|---|---|---|
| `HTML/Login/login.html` | `POST /api/v1/auth/login` | Save session and redirect by role. |
| `HTML/Login/registro.html` | `POST /api/v1/auth/registro` | Save session and redirect to Personal Dashboard. |
| `HTML/Login/recuperar.html` | `POST /api/v1/auth/recuperar` | Always show the same neutral message. |
| `HTML/Login/restablecer.html` | `POST /api/v1/auth/restablecer` | Read `token` from the query string; on success, link to login. |

Registration fields required by the backend: `nombre_completo`, `tipo_documento` (`CC`, `CE`, `PAS`, `TI`), `numero_documento`, `correo`, `celular` (10 digits), `contrasena`, `confirmacion`, `acepta_tratamiento_datos`.

Role redirect map:

| `usuario.rol` | Destination |
|---|---|
| `Administrador` | `HTML/Management_Dashboard/index.html` |
| `Cliente` | `HTML/Personal_Dashboard/index.html` |
| `Agente de viajes` | `HTML/Worker_Dashboard/index.html` |
| Anything else | Login with a clear error; do not guess. |

### 5.4 Management Dashboard pages (`Administrador`)

Every page includes the same dashboard shell: sidebar, top bar with user/role, logout, and a main content region. Sidebar links are normal `<a>` tags; the current page is marked with `aria-current="page"` in each HTML file.

| Page | Primary endpoints | Purpose |
|---|---|---|
| `index.html` | `/reportes/*`, `/indicadores`, `/bitacora?limit=5`, `/reservas?limit=5`, `/pqr?estado=abierto` | Real overview counts and recent activity. |
| `usuarios.html` | `/usuarios/*`, `/roles`, `/reportes/usuarios` | User create/edit and status changes. |
| `roles-permisos.html` | `/roles/*`, `/roles/:id/modulos`, `/modulos/*`, `/permisos/*` | Role create/edit, module assignment, permission CRUD. |
| `paquetes.html` | `/paquetes/*`, `/servicios-paquete/*`, `/paquetes/:id/servicios`, `/paquetes/:id/itinerarios`, `/paquetes/:id/transportes`, `/catalogo/paquetes` | Package create/edit, services, nested itinerary, nested transport, public preview. |
| `itinerarios.html` | `/itinerarios/*`, `/itinerarios/:id/actividades`, `/actividades-itinerario/:id`, `/paquetes` | Itinerary editing, activity add/update/delete. |
| `proveedores.html` | `/proveedores/*`, `/proveedores/:id/servicios`, `/servicios-proveedor/:id` | Provider create/edit, services, service status. |
| `contratos.html` | `/contratos/*`, `/contratos/por-vencer`, `/contratos/:id/otrosies`, `/otrosies/*`, `/alertas-contrato/*` | Contract create/edit, expiring contracts, addenda, alerts. |
| `transporte.html` | `/transportes/*`, `/programaciones-transporte/*`, `/paquetes/:id/transportes` | Transport create/edit, schedules, package transport. |
| `reservas.html` | `/reservas/*`, `/reservas/:id/informe.pdf`, `/reservas/:id/voucher/envio`, `/pasajeros/*` | Reservation create/edit, confirm, cancel, PDF, voucher, passengers. |
| `ventas-pagos.html` | `/ventas/*`, `/ventas/:id/pagos`, `/ventas/:id/comprobante.pdf`, `/pagos/*` | Sales, payments, receipt PDF, payment CRUD. |
| `clientes.html` | `/clientes/*`, `/clientes/:id/historial`, `/clientes/:id/interacciones`, `/clientes/:id/categorias`, `/cliente-categorias/*`, `/categorias-interes/*`, `/interacciones/*` | CRM, history, interactions, categories. |
| `pqr.html` | `/pqr/*` | List, respond, close. |
| `notificaciones.html` | `/notificaciones/*`, `/plantillas-notificacion/*`, `/configuracion-notificaciones/*`, `/envios-notificacion/*`, `/informes-envio/*` | Configuration, templates, sends, resend, send reports. |
| `desempeno.html` | `/desempeno/*`, `/informes-desempeno/*`, `/encuestas/*`, `/indicadores`, `/reportes/reservas`, `/reportes/proveedores` | Performance, reports, surveys, indicators. |
| `auditoria.html` | `/bitacora/*`, `/tokens-recuperacion/*`, `/tokens-revocados/*`, `/reportes/usuarios` | Audit log and token administration. |
| `clima.html` | `GET /api/weather` | Weather lab for any seed destination/date. |
| `perfil.html` | `GET /api/v1/usuarios/:id` (own `sub`) | Own account data and session details. |
| `api-console.html` | All 191 operations | Admin-only coverage harness. |

`api-console.html` is the guarantee of full coverage. It renders a form from `endpoint-manifest.js`: method, path, query, JSON body, send button, normalized response, status, and timing. It uses the same wrappers as the business pages. It is not linked from public pages and can be removed or gated before production if desired.

### 5.5 Personal Dashboard pages (`Cliente`)

| Page | Primary endpoints | Purpose |
|---|---|---|
| `index.html` | `/clientes/me`, `/clientes/me/reservas`, `/clientes/me/pqr`, `/encuestas/pendientes` | Summary of own profile, next trip, open PQR, pending surveys. |
| `perfil.html` | `GET /clientes/me`, `PUT /clientes/me` | View and update own profile. |
| `reservas.html` | `GET /clientes/me/reservas`, `GET /reservas/:id/informe.pdf`, `PATCH /reservas/:id/cancelacion` | Own reservation history; actions only for IDs returned by `/clientes/me/reservas`. |
| `pqr.html` | `GET /clientes/me/pqr`, `POST /pqr` | Own PQR history and new PQR. |
| `encuestas.html` | `GET /encuestas/pendientes`, `POST /encuestas` | Pending surveys and submission. |
| `reservar.html` | `GET /catalogo/paquetes/:id`, `GET /catalogo/paquetes/:id/disponibilidad`, `GET /clientes/me`, `GET /api/weather`, `POST /reservas` | Reservation flow using the client's own `id_cliente`, with weather before confirmation. |

The Personal Dashboard must **not** use broad endpoints such as `GET /ventas`, `GET /clientes`, `GET /reservas`, `GET /pqr`, or `PUT /clientes/:id`. This is a deliberate UI restriction (G12).

### 5.6 Worker Dashboard pages (`Agente de viajes`)

| Page | Primary endpoints | Purpose |
|---|---|---|
| `index.html` | `/reservas?limit=5`, `/paquetes?estado=publicado`, `/itinerarios`, `/programaciones-transporte` | Read-only operational overview. |
| `agenda.html` | `/reservas`, `/paquetes`, `/itinerarios`, `/programaciones-transporte`, `/transportes` | Schedules, dates, trips. |
| `clientes.html` | `GET /clientes` | Read-only client directory. |
| `reservas.html` | `GET /reservas`, `GET /reservas/:id`, `GET /reservas/:id/informe.pdf` | Read-only reservation detail and PDF. |
| `ventas.html` | `GET /ventas`, `GET /ventas/:id`, `GET /ventas/:id/comprobante.pdf` | Read-only sales and receipts. |
| `notificaciones.html` | `GET /notificaciones/configuracion`, `GET /notificaciones/plantillas`, `GET /envios-notificacion` | Read-only notification information. |
| `desempeno.html` | `GET /desempeno/retroalimentacion`, `GET /indicadores`, `GET /encuestas/pendientes` | Read-only performance information. |
| `perfil.html` | Session data only (G6) | Own name, email, role, and session expiry. |

The Worker Dashboard renders **no create, edit, delete, confirm, cancel, resend, or status controls**. Any link or button that represents an out-of-scope request opens a CSS-only alert panel: "Esta acción corresponde al área ejecutiva. Contacta al área ejecutiva para realizarla." The backend may allow the Agente to write; the UI does not expose it.

### 5.7 Role guard matrix

| Page group | Administrador | Cliente | Agente de viajes | Guest |
|---|---|---|---|---|
| Public pages | allow | allow | allow | allow |
| `Login/*` | redirect to Management | redirect to Personal | redirect to Worker | allow |
| `Management_Dashboard/*` | allow | redirect to Personal | redirect to Worker | redirect to Login |
| `Personal_Dashboard/*` | redirect to Management | allow | redirect to Worker | redirect to Login |
| `Worker_Dashboard/*` | redirect to Management | redirect to Personal | allow | redirect to Login |

Guards are UX only. The backend remains the authority. A guard script in `JavaScript_Fetch/pages/guard-*.page.js` checks the session, decodes the JWT, verifies expiry, and redirects.

---

## 6. Design system via Hallmark

### 6.1 Installation gate

Hallmark is already present at `/home/miranda/.agents/skills/hallmark/SKILL.md` on this machine, but the plan must remain reproducible.

```bash
# Check
test -f ~/.agents/skills/hallmark/SKILL.md && echo "Hallmark installed" \
  || npx skills add nutlope/hallmark@hallmark -g -y

# Verify
test -f ~/.agents/skills/hallmark/SKILL.md
```

If the command fails:

1. Try `npx skills add nutlope/hallmark -g -y`.
2. If the CLI is unavailable, install manually by placing the Hallmark skill at `~/.agents/skills/hallmark/` with its `SKILL.md` and `references/`.
3. Do not start Phase 3 until the file exists and has been read.

Read at minimum: `SKILL.md`, `references/structure.md`, `references/responsive.md`, `references/interaction-and-states.md`, `references/slop-test.md`, and `references/anti-patterns.md`.

### 6.2 Pre-flight

Hallmark's pre-flight must scan the existing reference, not the new empty folder:

- Fonts: `Playfair Display` (display) and `EB Garamond` (body), local WOFF2.
- Palette: Midnight & Gold from `FRONTEND/css/desingSystem.css`.
  - `--primario: #2000B8`
  - `--dorado: #B8A200`
  - `--medianoche: #000338`
  - Surfaces: `#FDF6E4`, `#FFFDF7`, `#F5EEDB`.
  - Text: `#000338` and its muted variants.
- Motion: no motion library in the reference. Use CSS only.
- Spacing: existing 4/8-point scale with `--space-*` variables.
- Framework: vanilla HTML, no framework.

Record the findings in `docs/design.md` with file/line citations. If Hallmark's cached pre-flight exists, re-scan because `FRONTEND_REAL` is new.

### 6.3 What Hallmark decides

Hallmark owns:

- Genre and macrostructure per page group (public home, catalog, detail, auth, dashboards).
- Section rhythm and heading placement.
- Hero enrichment and the airplane-through-letters composition.
- Type scale, spacing rhythm, borders, shadows, and motion vocabulary within the brand.
- Component voice and interaction discipline.
- The weather card's visual language and animation storyboard.
- Empty, loading, error, and success states.
- The pre-emit self-critique and slop-test pass.

Hallmark does **not** own:

- The backend contract.
- The folder rules.
- The role model.
- The requirement that all APIs are consumable via fetch.
- The three-layer CSS restriction.

### 6.4 Reconciling Hallmark tokens with the no-token-layer rule

Hallmark requires named tokens (`var(--color-accent)`) and forbids inline colors. The user forbids a `tokens` layer. The reconciliation:

- Put the `@font-face` declarations and the `:root` custom-property block at the top of `CSS/01_atoms/a01-root.css`.
- Treat that file as **Atom 00 — brand variables**, not as a token layer. It is an atom because it defines the smallest indivisible visual values.
- Every other CSS file references `var(--...)`. No raw hex, `rgb()`, or `oklch()` outside `a01-root.css`.
- No `tokens.css`, no `_tokens.css`, no `base` folder, no `@import`.
- Document the exception in `docs/design.md`: "Brand variables live inside an atom to satisfy the three-layer rule."

This keeps Hallmark's locked-token discipline and the user's folder rule simultaneously.

### 6.5 CSS layer responsibilities

**Atoms** are indivisible and context-free:

- Root variables/fonts.
- Typography primitives (headings, paragraphs, links, lists).
- Buttons and button states.
- Form controls, labels, help text, error text, checkboxes, radios, selects, textareas.
- Badges/chips for statuses.
- Icons, avatars, dividers, skeletons.
- Access-guard state.

Atoms must not know about the API, the page, or other components.

**Molecules** combine atoms with one responsibility:

- Primary nav and dropdown.
- Hero and airplane composition.
- Weather card and condition animation layers.
- Package card.
- Search/filter bar.
- Form field (label + control + help + error).
- Data table (header, rows, status cells).
- Pagination.
- Alert and inline feedback.
- CSS-only modal/confirm panel.
- CSS-only tabs.
- Stat card.
- Empty state.
- Breadcrumb.

Molecules may know their internal atoms but not page layout.

**Organisms** combine molecules into page regions:

- Site header.
- Site footer.
- Dashboard shell (sidebar, top bar, content region).
- Card grid.
- CRUD panel (toolbar + table + pagination + feedback).
- Auth panel.
- Weather section.
- Featured packages.
- PQR section.
- Dashboard overview.
- Itinerary timeline.
- Notification list.
- API console.

Organisms may define grid placement for their own region, but they must not become a page template.

### 6.6 Component state discipline

Every interactive atom and molecule must ship all relevant states:

| State | Where |
|---|---|
| default | all controls |
| hover | pointer devices |
| `:focus-visible` | all controls and links |
| active | buttons, links |
| disabled | unavailable actions |
| loading | buttons and panels during fetch |
| error | form fields and panels after API errors |
| success | form confirmation and saved state |

Use `data-state="loading|error|success"` attributes set by page controllers, with CSS targeting `[data-state="..."]`. No JS style changes.

### 6.7 Hero airplane composition

The exact copy is `Viajes increibles a precios creibles`. Do not silently change the string; if accents are desired, confirm with the user first.

CSS-only technique:

1. Render the real `<h1>` with the full text.
2. Place a decorative `<img src="/IMG/avion.svg" alt="" aria-hidden="true">` over the heading.
3. Add a duplicate heading layer with `aria-hidden="true"` and a `clip-path`/`mask-image` that reveals only the slice that should pass in front of the airplane.
4. Animate the airplane with a single `@keyframes` translate/rotate path on load.
5. At `prefers-reduced-motion: reduce`, show the airplane in its final position with no animation.

Hallmark finalizes the geometry. The plan requires the effect to be CSS-only and accessible.

### 6.8 Weather animation storyboard

The backend normalizes WMO codes into these categories:

`despejado`, `nublado`, `niebla`, `llovizna`, `lluvia`, `nieve`, `tormenta`, `desconocida`.

The card sets `data-weather="<category>"` from the API response. CSS renders one layer per category:

| Category | CSS animation |
|---|---|
| `despejado` | Sun with a slow pulse/rotate and warm glow. |
| `nublado` | Two cloud shapes drifting at different speeds. |
| `niebla` | Layered horizontal mist bands with opacity drift. |
| `llovizna` | Sparse thin drops. |
| `lluvia` | Denser drops with a subtle splash. |
| `nieve` | Slow falling flakes with rotation. |
| `tormenta` | Dark cloud, rain, and a low-frequency flash. |
| `desconocida` | Neutral cloud with a question-mark icon. |

All animations are CSS `@keyframes`, paused or simplified under `prefers-reduced-motion`. The temperature and condition text remain readable without the animation.

### 6.9 Hallmark quality gates

Before any page is considered done:

- Pre-emit critique on six axes (Philosophy, Hierarchy, Execution, Specificity, Restraint, Variety), each ≥ 3.
- No invented metrics, testimonials, logos, or provider records.
- No italic display headers; emphasis via weight, accent, or underline.
- Mobile checks at 320, 375, 414, and 768 px.
- No horizontal page scroll; `overflow-x: clip` on `html` and `body`.
- Image grid tracks use `minmax(0, 1fr)`.
- Long headings wrap with `overflow-wrap: anywhere`.
- No fake browser/phone/IDE chrome.
- No mid-render token improvisation.
- No two-line clickable text in nav, buttons, or breadcrumbs.
- Contrast passes WCAG AA.

---

## 7. Fetch layer architecture

### 7.1 Layers

```text
HTML page
  └── pages/<page>.page.js        # DOM binding only
        └── <resource>.fetch.js   # one function per endpoint / CRUD client
              └── core/http.js    # the only place that calls fetch()
                    └── core/config.js, session.js, errors.js, pagination.js
```

Rules:

- `core/http.js` is the only file allowed to contain `fetch(`.
- Resource modules never touch the DOM.
- Page controllers never build URLs or headers; they call resource functions.
- Page controllers may read DOM values, call wrappers, and render normalized results.
- `endpoint-manifest.js` is data only: method, path, permission, wrapper name, and UI page for every operation.

### 7.2 `core/config.js`

Exports constants:

- `API_BASE_URL = 'http://localhost:3000/api/v1'`
- `WEATHER_BASE_URL = 'http://localhost:3000/api/weather'`
- `APP_BASE = '/'` (root-relative frontend paths)
- `ROLE_ROUTES` map (role → dashboard URL)
- `DEFAULT_TIMEZONE = 'America/Bogota'`
- `WEATHER_FORECAST_MAX_DAYS = 16` (backend maximum)
- `WEATHER_FORECAST_DEFAULT_DAYS = 7` (backend default when no date is sent)
- `REQUEST_TIMEOUT_MS = 15000`

The destination map lives in `core/weather-places.js` (section 9.2), not in `config.js`, so the weather feature owns its own data. It is a frontend constant because the backend exposes no public destinations endpoint (G7). It must stay aligned with `Parametrizacion/seed.sql`. If a destination is missing, the weather card shows "Clima no disponible para este destino" instead of guessing coordinates or calling an external geocoder.

No environment variables are needed. The values are visible in source and are acceptable for a local academic deployment. For production, replace them with the deployed backend origin.

### 7.3 `core/http.js`

One `request(path, options)` function returns a normalized result:

```text
{
  ok: boolean,
  status: number,
  data: any,
  meta: object|null,
  mensaje: string,
  error: { codigo, mensaje, detalles? }|null,
  raw: any,
  headers: Headers
}
```

Responsibilities:

- Build the URL from `API_BASE_URL` or `WEATHER_BASE_URL`.
- Append query params, skipping `undefined`, `null`, and `''`. Join arrays with commas.
- Add `Authorization: Bearer <token>` when a token exists and `auth !== false`.
- Set `Content-Type: application/json` for JSON bodies.
- Use `AbortController` with `REQUEST_TIMEOUT_MS`.
- Parse JSON; handle empty bodies.
- Normalize the main envelope (`ok`/`mensaje`/`data`/`meta`) and the weather envelope (`success`/`message`/`data`).
- On `401`: clear session and redirect to login, except when the request is the login call.
- On network/timeout: return `ok:false` with a friendly Spanish message and a retryable flag.
- Never throw raw exceptions to page controllers.
- Support `responseType: 'blob'` for PDF endpoints. For blobs, return `{ ok, status, blob, filename, contentType }`.

Filename extraction: use `Content-Disposition` if present; otherwise use a sensible default such as `informe-reserva-<id>.pdf` or `comprobante-venta-<id>.pdf`.

### 7.4 `core/session.js`

Functions:

- `saveSession(token, usuario)`
- `getSession()`
- `getToken()`
- `getUsuario()`
- `getPayload()` — decodes the JWT payload with base64url handling; never verifies the signature client-side.
- `isExpired()`
- `clearSession()`
- `can(modulo, accion)` — admin bypass; otherwise checks the exact `modulo` string and `puede_<accion> === 1`.
- `requireRole(roles)` — redirects if the current role is not allowed.
- `redirectToDashboard(rol)`
- `logout()` — calls `POST /auth/logout`, clears session in `finally`, redirects to login.

Storage keys: `toh.token` and `toh.usuario` in `sessionStorage`.

The JWT payload is used for permissions and expiry only. The role shown in the UI comes from `usuario.rol` returned by login. If they differ, trust `usuario.rol` for routing and the JWT for permission checks; log nothing sensitive.

### 7.5 `core/errors.js`

Maps backend error codes to user-facing behavior:

| Code | UI behavior |
|---|---|
| `VALIDACION` | Inline field errors when `detalles` has `campo`; otherwise a form-level alert. |
| `NO_AUTORIZADO` | Clear session, redirect to login with `motivo=sesion-expirada`. |
| `PROHIBIDO` | Inline alert: no permission; keep the page. |
| `NO_ENCONTRADO` | Empty/not-found state with a back link. |
| `DUPLICADO` | Field-level or form-level conflict message. |
| `LLAVE_FORANEA` | Explain that a referenced record does not exist. |
| `BASE_DATOS` | Generic "No se pudo completar la operación" with retry. |
| `TASA_EXCEDIDA` | Show the wait message from the backend; disable submit temporarily. |
| `INTERNO` | Generic error with retry; do not show stack traces. |
| `RUTA_NO_ENCONTRADA` | Should not happen; log to console and show a generic error. |

Weather error codes: `VALIDACION`, `NO_ENCONTRADO`, `DESTINO_SIN_COORDENADAS`, `LIMITE_TASA`, `ERROR_UPSTREAM`, `SOLICITUD_RECHAZADA`, `TIMEOUT`, `RED`, `RESPUESTA_INVALIDA`, `ERROR_INTERNO`. Show the backend message and the attribution; never block the reservation flow because weather failed.

### 7.6 `core/pagination.js`

- `readPageParams(searchParams)` → `{ page, limit, q, ... }`
- `buildPageQuery(params)` → query object with defaults.
- `renderMeta(meta)` is not here; page controllers use `meta` to update pagination labels and links.
- Default `limit`: 20 for dashboards, 12 for catalog cards, 50 for API console.

### 7.7 `core/format.js`

- `formatCurrency(value)` → COP with `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`.
- `formatDate(value)` → `es-CO` date.
- `formatDateTime(value)` → `es-CO` date and time.
- `formatBoolean(value)` → `Sí`/`No`.
- `formatEstado(value)` → human label; CSS handles color via `data-estado`.
- `truncate(text, max)`.
- `escapeText` is unnecessary if `textContent` is used; keep it only for attribute values if needed.

### 7.8 `core/crud.js`

A factory for the 16 generic CRUD resources:

```text
createCrudClient(basePath) -> {
  listar(query),
  obtener(id),
  crear(body),
  actualizar(id, body),
  eliminar(id)
}
```

Exceptions are documented in the resource module:

- `actividades-itinerario`: no `listar`, no `crear`; only `actualizar` and `eliminar`.
- `servicios-proveedor`: no `listar`, no `crear`; only `actualizar` and `cambiarEstado`.
- `envios-notificacion`: only `listar` and `reenviar`.
- `cliente-categorias`: composite key; `obtener(idCliente, idCategoria)`, `crear(body)`, `listar()`, `eliminar(idCliente, idCategoria)`.
- `categorias-interes`: only `listar` and `crear`.
- `notificaciones`: custom paths, not generic CRUD.

### 7.9 Resource wrapper convention

Each resource module exports named functions that map one-to-one to operations. Examples:

- `paquetes.fetch.js`: `listar`, `obtener`, `crear`, `actualizar`, `cambiarEstado`, `asociarServicio`, `eliminarServicio`, `crearItinerario`, `listarTransportes`, `programarTransporte`.
- `reservas.fetch.js`: `listar`, `obtener`, `crear`, `actualizar`, `confirmar`, `cancelar`, `descargarInforme`, `enviarVoucher`.
- `clientes.fetch.js`: `obtenerPropio`, `actualizarPropio`, `obtenerPropiasReservas`, `obtenerPropiosPqr`, `crear`, `listar`, `obtener`, `actualizar`, `historial`, `registrarInteraccion`, `setCategorias`.
- `weather.fetch.js`: `obtenerClima({ latitude, longitude, timezone, startDate, endDate, forecastDays, refresh })`.

The wrapper names in the coverage matrix are the source of truth. If an operation has no friendly business form, the wrapper still exists and the API console invokes it.

### 7.10 Page controller pattern

Each HTML page includes exactly one module script:

```html
<script type="module" src="/HTML/JavaScript_Fetch/pages/<page>.page.js"></script>
```

The controller:

1. Runs the role guard.
2. Selects pre-existing DOM nodes with `data-role`.
3. Reads query params or form values.
4. Calls one or more wrappers.
5. Sets `data-state` on the region.
6. Renders rows/cards with `textContent` and `document.createElement`.
7. Renders `meta` pagination labels.
8. Renders API validation details next to fields.
9. Binds the next action to the same wrappers.

No controller defines colors, spacing, animations, or layout. It only supplies data and semantic state.

### 7.11 Endpoint manifest and API console

`endpoint-manifest.js` is an array of 191 entries:

```text
{
  id: 'paquetes.listar',
  module: 'Paquetes',
  method: 'GET',
  path: '/paquetes',
  auth: true,
  permission: '/paquetes:ver',
  wrapper: 'paquetes.fetch.js#listar',
  ui: 'Management_Dashboard/paquetes.html',
  envelope: 'main'
}
```

The manifest is used by:

- `api-console.html` to render the full operation list.
- `docs/endpoint-coverage.md` to track wrapper/UI/verified status.
- The final acceptance audit (section 12) to prove 191/191.

The console supports path params, query params, JSON body, and blob responses. It shows the normalized result, HTTP status, and elapsed time. It is admin-only and is not linked from public pages.

### 7.12 Fetch-layer checklist

- [ ] `core/config.js` has the real base URLs, role routes, and forecast limits.
- [ ] `core/weather-places.js` has the four-destination coordinate map.
- [ ] `core/http.js` handles both envelopes, 401, 403, validation, timeout, network, empty body, and blob.
- [ ] `core/session.js` saves/clears session, decodes JWT, checks expiry, and implements admin bypass.
- [ ] `core/errors.js` maps every documented code.
- [ ] `core/pagination.js` reads and builds page params.
- [ ] `core/format.js` formats COP, dates, booleans, and statuses.
- [ ] `core/crud.js` covers the 16 generic resources and their exceptions.
- [ ] Every resource module from the matrix exists.
- [ ] Every operation in `endpoint-manifest.js` has a wrapper.
- [ ] No `fetch(` outside `core/http.js`.
- [ ] No `innerHTML` with API data.
- [ ] No token in `console.log`.
- [ ] API console can invoke all 191 operations.

---

## 8. Complete endpoint coverage matrix

### 8.1 Operation count

| Group | Operations |
|---|---:|
| Public, auth, catalog, weather | 9 |
| Specialized business resources | 102 |
| Generic CRUD resources | 80 |
| **Total** | **191** |

The count was produced by parsing `BACKEND/src/config/app.js` and every file under `BACKEND/src/routes/`, plus `BACKEND/open_meteo/routes/WeatherRoutes.js`.

Legend:

- **AUTH** = valid Bearer token required, no specific module permission.
- **PUBLIC** = no token required by the current code.
- **PUBLIC\*** = no token in the current code, but the UI treats it as admin-only because the route is business-sensitive (G4).
- **Blob** = response is a file, not JSON.

### 8.2 Public, auth, catalog, and weather (9)

| # | Method | Actual path | Access | Wrapper | UI |
|---|---|---|---|---|---|
| 1 | POST | `/api/v1/auth/login` | PUBLIC | `auth.fetch.js#login` | `Login/login.html` |
| 2 | POST | `/api/v1/auth/logout` | AUTH | `auth.fetch.js#logout` | all dashboards, header |
| 3 | POST | `/api/v1/auth/recuperar` | PUBLIC | `auth.fetch.js#recuperar` | `Login/recuperar.html` |
| 4 | POST | `/api/v1/auth/restablecer` | PUBLIC | `auth.fetch.js#restablecer` | `Login/restablecer.html` |
| 5 | POST | `/api/v1/auth/registro` | PUBLIC | `auth.fetch.js#registro` | `Login/registro.html` |
| 6 | GET | `/api/v1/catalogo/paquetes` | PUBLIC | `catalogo.fetch.js#listarPaquetes` | home, `Main/catalogo.html`, `Main/paquetes.html` |
| 7 | GET | `/api/v1/catalogo/paquetes/:id` | PUBLIC | `catalogo.fetch.js#obtenerPaquete` | `Main/paquete-detalle.html`, `Personal_Dashboard/reservar.html` |
| 8 | GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | PUBLIC | `catalogo.fetch.js#obtenerDisponibilidad` | `Main/paquete-detalle.html`, `Personal_Dashboard/reservar.html` |
| 9 | GET | `/api/weather` | PUBLIC | `weather.fetch.js#obtenerClima` | home, package detail, `Personal_Dashboard/reservar.html`, `Management_Dashboard/clima.html` |

### 8.3 Specialized business resources — part 1 (54)

#### Reportes (3)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/reportes/usuarios` | `usuarios:ver` | `reportes.fetch.js#usuarios` | `Management_Dashboard/auditoria.html`, `index.html` |
| GET | `/api/v1/reportes/reservas` | `desempeno:ver` | `reportes.fetch.js#reservas` | `Management_Dashboard/desempeno.html`, `index.html` |
| GET | `/api/v1/reportes/proveedores` | `desempeno:ver` | `reportes.fetch.js#proveedores` | `Management_Dashboard/desempeno.html` |

#### Paquetes (10)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/paquetes` | `/paquetes:crear` | `paquetes.fetch.js#crear` | `Management_Dashboard/paquetes.html` |
| GET | `/api/v1/paquetes` | `/paquetes:ver` | `paquetes.fetch.js#listar` | `Management_Dashboard/paquetes.html`, `Worker_Dashboard/agenda.html` |
| GET | `/api/v1/paquetes/:id` | `/paquetes:ver` | `paquetes.fetch.js#obtener` | `Management_Dashboard/paquetes.html`, Worker detail |
| PUT | `/api/v1/paquetes/:id` | `/paquetes:editar` | `paquetes.fetch.js#actualizar` | `Management_Dashboard/paquetes.html` |
| PATCH | `/api/v1/paquetes/:id/estado` | `/paquetes:cambiar_estado` | `paquetes.fetch.js#cambiarEstado` | `Management_Dashboard/paquetes.html` |
| POST | `/api/v1/paquetes/:id/servicios` | `/paquetes:editar` | `paquetes.fetch.js#asociarServicio` | `Management_Dashboard/paquetes.html` |
| DELETE | `/api/v1/paquetes/:id/servicios/:idServicio` | `/paquetes:editar` | `paquetes.fetch.js#eliminarServicio` | `Management_Dashboard/paquetes.html` |
| POST | `/api/v1/paquetes/:id/itinerarios` | `/paquetes:editar` | `paquetes.fetch.js#crearItinerario` | `Management_Dashboard/paquetes.html` |
| GET | `/api/v1/paquetes/:id/transportes` | `/paquetes:ver` | `paquetes.fetch.js#listarTransportes` | `Management_Dashboard/paquetes.html`, Worker |
| POST | `/api/v1/paquetes/:id/transportes` | `/paquetes:editar` | `paquetes.fetch.js#programarTransporte` | `Management_Dashboard/paquetes.html` |

#### Itinerarios (5)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/itinerarios` | `/itinerarios:ver` | `itinerarios.fetch.js#listar` | `Management_Dashboard/itinerarios.html`, `Worker_Dashboard/agenda.html`, `Management_Dashboard/clima.html` |
| GET | `/api/v1/itinerarios/:id` | `/itinerarios:ver` | `itinerarios.fetch.js#obtener` | `Management_Dashboard/itinerarios.html`, Worker detail |
| PUT | `/api/v1/itinerarios/:id` | `/itinerarios:editar` | `itinerarios.fetch.js#actualizar` | `Management_Dashboard/itinerarios.html` |
| PATCH | `/api/v1/itinerarios/:id/estado` | `/itinerarios:cambiar_estado` | `itinerarios.fetch.js#cambiarEstado` | `Management_Dashboard/itinerarios.html` |
| POST | `/api/v1/itinerarios/:id/actividades` | `/itinerarios:editar` | `itinerarios.fetch.js#agregarActividad` | `Management_Dashboard/itinerarios.html` |

#### Actividades de itinerario (2)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| PUT | `/api/v1/actividades-itinerario/:id` | `/itinerarios:editar` | `actividades.fetch.js#actualizar` | `Management_Dashboard/itinerarios.html` |
| DELETE | `/api/v1/actividades-itinerario/:id` | `/itinerarios:editar` | `actividades.fetch.js#eliminar` | `Management_Dashboard/itinerarios.html` |

#### Proveedores (7)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/proveedores` | `proveedores:crear` | `proveedores.fetch.js#crear` | `Management_Dashboard/proveedores.html` |
| GET | `/api/v1/proveedores` | `proveedores:ver` | `proveedores.fetch.js#listar` | `Management_Dashboard/proveedores.html` |
| GET | `/api/v1/proveedores/:id` | `proveedores:ver` | `proveedores.fetch.js#obtener` | `Management_Dashboard/proveedores.html` |
| PUT | `/api/v1/proveedores/:id` | `proveedores:editar` | `proveedores.fetch.js#actualizar` | `Management_Dashboard/proveedores.html` |
| PATCH | `/api/v1/proveedores/:id/estado` | `proveedores:cambiar_estado` | `proveedores.fetch.js#cambiarEstado` | `Management_Dashboard/proveedores.html` |
| GET | `/api/v1/proveedores/:id/servicios` | `proveedores:ver` | `proveedores.fetch.js#listarServicios` | `Management_Dashboard/proveedores.html` |
| POST | `/api/v1/proveedores/:id/servicios` | `proveedores:crear` | `proveedores.fetch.js#crearServicio` | `Management_Dashboard/proveedores.html` |

#### Servicios de proveedor (2)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| PUT | `/api/v1/servicios-proveedor/:id` | `proveedores:editar` | `serviciosProveedor.fetch.js#actualizar` | `Management_Dashboard/proveedores.html` |
| PATCH | `/api/v1/servicios-proveedor/:id/estado` | `proveedores:cambiar_estado` | `serviciosProveedor.fetch.js#cambiarEstado` | `Management_Dashboard/proveedores.html` |

#### Contratos (6)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/contratos` | `contratos:crear` | `contratos.fetch.js#crear` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/contratos` | `contratos:ver` | `contratos.fetch.js#listar` | `Management_Dashboard/contratos.html` |
| GET | `/api/v1/contratos/por-vencer` | `contratos:ver` | `contratos.fetch.js#porVencer` | `Management_Dashboard/contratos.html`, `index.html` |
| GET | `/api/v1/contratos/:id` | `contratos:ver` | `contratos.fetch.js#obtener` | `Management_Dashboard/contratos.html` |
| PUT | `/api/v1/contratos/:id` | `contratos:editar` | `contratos.fetch.js#actualizar` | `Management_Dashboard/contratos.html` |
| POST | `/api/v1/contratos/:id/otrosies` | `contratos:editar` | `contratos.fetch.js#registrarOtrosi` | `Management_Dashboard/contratos.html` |

#### Transportes (5)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/transportes` | `transportes:crear` | `transportes.fetch.js#crear` | `Management_Dashboard/transporte.html` |
| GET | `/api/v1/transportes` | `transportes:ver` | `transportes.fetch.js#listar` | `Management_Dashboard/transporte.html`, `Worker_Dashboard/agenda.html` |
| GET | `/api/v1/transportes/:id` | `transportes:ver` | `transportes.fetch.js#obtener` | `Management_Dashboard/transporte.html` |
| PUT | `/api/v1/transportes/:id` | `transportes:editar` | `transportes.fetch.js#actualizar` | `Management_Dashboard/transporte.html` |
| PATCH | `/api/v1/transportes/:id/estado` | `transportes:cambiar_estado` | `transportes.fetch.js#cambiarEstado` | `Management_Dashboard/transporte.html` |

#### Reservas (8)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/reservas` | `reservas:crear` | `reservas.fetch.js#crear` | `Management_Dashboard/reservas.html`, `Personal_Dashboard/reservar.html` |
| GET | `/api/v1/reservas` | `reservas:ver` | `reservas.fetch.js#listar` | `Management_Dashboard/reservas.html`, `Worker_Dashboard/reservas.html` |
| GET | `/api/v1/reservas/:id` | `reservas:ver` | `reservas.fetch.js#obtener` | `Management_Dashboard/reservas.html`, Worker detail |
| PATCH | `/api/v1/reservas/:id/confirmacion` | `reservas:cambiar_estado` | `reservas.fetch.js#confirmar` | `Management_Dashboard/reservas.html` |
| PUT | `/api/v1/reservas/:id` | `reservas:editar` | `reservas.fetch.js#actualizar` | `Management_Dashboard/reservas.html` |
| PATCH | `/api/v1/reservas/:id/cancelacion` | `reservas:cambiar_estado` | `reservas.fetch.js#cancelar` | `Management_Dashboard/reservas.html`, own reservation in Personal |
| GET | `/api/v1/reservas/:id/informe.pdf` | `reservas:ver` | `reservas.fetch.js#descargarInforme` | Management, Personal (own), Worker |
| POST | `/api/v1/reservas/:id/voucher/envio` | `reservas:ver` | `reservas.fetch.js#enviarVoucher` | `Management_Dashboard/reservas.html` |

#### Ventas (6)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/ventas` | `ventas:crear` | `ventas.fetch.js#crear` | `Management_Dashboard/ventas-pagos.html` |
| GET | `/api/v1/ventas` | `ventas:ver` | `ventas.fetch.js#listar` | `Management_Dashboard/ventas-pagos.html`, `Worker_Dashboard/ventas.html` |
| GET | `/api/v1/ventas/:id` | `ventas:ver` | `ventas.fetch.js#obtener` | `Management_Dashboard/ventas-pagos.html`, Worker detail |
| POST | `/api/v1/ventas/:id/pagos` | `ventas:crear` | `ventas.fetch.js#registrarPago` | `Management_Dashboard/ventas-pagos.html` |
| PATCH | `/api/v1/ventas/:id/anulacion` | `ventas:cambiar_estado` | `ventas.fetch.js#anular` | `Management_Dashboard/ventas-pagos.html` |
| GET | `/api/v1/ventas/:id/comprobante.pdf` | `ventas:ver` | `ventas.fetch.js#descargarComprobante` | Management, Worker (blob) |

---

### 8.4 Specialized business resources — part 2 (48)

#### Clientes (11)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/clientes/me` | AUTH | `clientes.fetch.js#obtenerPropio` | `Personal_Dashboard/perfil.html`, `index.html`, `reservar.html` |
| PUT | `/api/v1/clientes/me` | AUTH | `clientes.fetch.js#actualizarPropio` | `Personal_Dashboard/perfil.html` |
| GET | `/api/v1/clientes/me/reservas` | AUTH | `clientes.fetch.js#obtenerPropiasReservas` | `Personal_Dashboard/index.html`, `reservas.html` |
| GET | `/api/v1/clientes/me/pqr` | AUTH | `clientes.fetch.js#obtenerPropiosPqr` | `Personal_Dashboard/index.html`, `pqr.html` |
| POST | `/api/v1/clientes` | `clientes:crear` | `clientes.fetch.js#crear` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/clientes` | `clientes:ver` | `clientes.fetch.js#listar` | `Management_Dashboard/clientes.html`, `Worker_Dashboard/clientes.html` |
| GET | `/api/v1/clientes/:id` | `clientes:ver` | `clientes.fetch.js#obtener` | `Management_Dashboard/clientes.html` |
| PUT | `/api/v1/clientes/:id` | `clientes:editar` | `clientes.fetch.js#actualizar` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/clientes/:id/historial` | `clientes:ver` | `clientes.fetch.js#historial` | `Management_Dashboard/clientes.html` |
| POST | `/api/v1/clientes/:id/interacciones` | `clientes:editar` | `clientes.fetch.js#registrarInteraccion` | `Management_Dashboard/clientes.html` |
| PUT | `/api/v1/clientes/:id/categorias` | `clientes:editar` | `clientes.fetch.js#setCategorias` | `Management_Dashboard/clientes.html` |

#### Cliente-categorías (4)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/cliente-categorias` | PUBLIC* | `clienteCategorias.fetch.js#crear` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/cliente-categorias` | PUBLIC* | `clienteCategorias.fetch.js#listar` | `Management_Dashboard/clientes.html` |
| GET | `/api/v1/cliente-categorias/:idCliente/:idCategoria` | PUBLIC* | `clienteCategorias.fetch.js#obtener` | `Management_Dashboard/clientes.html` |
| DELETE | `/api/v1/cliente-categorias/:idCliente/:idCategoria` | PUBLIC* | `clienteCategorias.fetch.js#eliminar` | `Management_Dashboard/clientes.html` |

#### PQR (4)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/pqr` | AUTH | `pqr.fetch.js#crear` | `Personal_Dashboard/pqr.html`, `Main/pqr.html` (authenticated) |
| GET | `/api/v1/pqr` | `pqr:ver` | `pqr.fetch.js#listar` | `Management_Dashboard/pqr.html` |
| PATCH | `/api/v1/pqr/:id/respuesta` | `pqr:editar` | `pqr.fetch.js#responder` | `Management_Dashboard/pqr.html` |
| PATCH | `/api/v1/pqr/:id/cierre` | `pqr:editar` | `pqr.fetch.js#cerrar` | `Management_Dashboard/pqr.html` |

#### Categorías de interés (2)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/categorias-interes` | `clientes:ver` | `categoriasInteres.fetch.js#listar` | `Management_Dashboard/clientes.html` |
| POST | `/api/v1/categorias-interes` | `clientes:crear` | `categoriasInteres.fetch.js#crear` | `Management_Dashboard/clientes.html` |

#### Notificaciones (4)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/notificaciones/configuracion` | `notificaciones:ver` | `notificaciones.fetch.js#obtenerConfiguracion` | `Management_Dashboard/notificaciones.html`, `Worker_Dashboard/notificaciones.html` |
| PUT | `/api/v1/notificaciones/configuracion` | `notificaciones:editar` | `notificaciones.fetch.js#actualizarConfiguracion` | `Management_Dashboard/notificaciones.html` |
| GET | `/api/v1/notificaciones/plantillas` | `notificaciones:ver` | `notificaciones.fetch.js#listarPlantillas` | Management, Worker |
| PUT | `/api/v1/notificaciones/plantillas/:tipo` | `notificaciones:editar` | `notificaciones.fetch.js#actualizarPlantilla` | `Management_Dashboard/notificaciones.html` |

#### Envíos de notificación (2)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/envios-notificacion` | `notificaciones:ver` | `enviosNotificacion.fetch.js#listar` | Management, Worker |
| POST | `/api/v1/envios-notificacion/:id/reenvio` | `notificaciones:editar` | `enviosNotificacion.fetch.js#reenviar` | `Management_Dashboard/notificaciones.html` |

#### Desempeño (4)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/desempeno/retroalimentacion` | `desempeno:ver` | `desempeno.fetch.js#retroalimentacion` | Management, Worker |
| POST | `/api/v1/desempeno/informes` | `desempeno:crear` | `desempeno.fetch.js#generarInforme` | `Management_Dashboard/desempeno.html` |
| GET | `/api/v1/desempeno/informes/:id` | `desempeno:ver` | `desempeno.fetch.js#obtenerInforme` | `Management_Dashboard/desempeno.html` |
| POST | `/api/v1/desempeno/informes/:id/envio` | `desempeno:ver` | `desempeno.fetch.js#enviarInforme` | `Management_Dashboard/desempeno.html` |

#### Encuestas (3)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/encuestas/pendientes` | `desempeno:ver` | `encuestas.fetch.js#listarPendientes` | `Personal_Dashboard/encuestas.html`, `Worker_Dashboard/desempeno.html` |
| POST | `/api/v1/encuestas` | AUTH | `encuestas.fetch.js#crear` | `Personal_Dashboard/encuestas.html` |
| PATCH | `/api/v1/encuestas/:id/categoria` | `desempeno:editar` | `encuestas.fetch.js#categorizar` | `Management_Dashboard/desempeno.html` |

#### Indicadores (1)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| GET | `/api/v1/indicadores` | `desempeno:ver` | `indicadores.fetch.js#obtener` | `Management_Dashboard/index.html`, `desempeno.html`, `Worker_Dashboard/desempeno.html` |

#### Roles (8)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/roles` | `roles:crear` | `roles.fetch.js#crear` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/roles` | `roles:ver` | `roles.fetch.js#listar` | `Management_Dashboard/roles-permisos.html`, `usuarios.html` |
| GET | `/api/v1/roles/:id` | `roles:ver` | `roles.fetch.js#obtener` | `Management_Dashboard/roles-permisos.html` |
| PUT | `/api/v1/roles/:id` | `roles:editar` | `roles.fetch.js#actualizar` | `Management_Dashboard/roles-permisos.html` |
| PATCH | `/api/v1/roles/:id/estado` | `roles:cambiar_estado` | `roles.fetch.js#cambiarEstado` | `Management_Dashboard/roles-permisos.html` |
| POST | `/api/v1/roles/:id/modulos` | `roles:editar` | `roles.fetch.js#asignarModulo` | `Management_Dashboard/roles-permisos.html` |
| GET | `/api/v1/roles/:id/modulos` | `roles:ver` | `roles.fetch.js#listarModulos` | `Management_Dashboard/roles-permisos.html` |
| DELETE | `/api/v1/roles/:id/modulos/:idModulo` | `roles:editar` | `roles.fetch.js#retirarModulo` | `Management_Dashboard/roles-permisos.html` |

#### Usuarios (5)

| Method | Path | Permission | Wrapper | UI |
|---|---|---|---|---|
| POST | `/api/v1/usuarios` | `usuarios:crear` | `usuarios.fetch.js#crear` | `Management_Dashboard/usuarios.html` |
| GET | `/api/v1/usuarios` | `usuarios:ver` | `usuarios.fetch.js#listar` | `Management_Dashboard/usuarios.html` |
| GET | `/api/v1/usuarios/:id` | `usuarios:ver` | `usuarios.fetch.js#obtener` | `Management_Dashboard/usuarios.html`, `perfil.html` |
| PUT | `/api/v1/usuarios/:id` | `usuarios:editar` | `usuarios.fetch.js#actualizar` | `Management_Dashboard/usuarios.html` |
| PATCH | `/api/v1/usuarios/:id/estado` | `usuarios:cambiar_estado` | `usuarios.fetch.js#cambiarEstado` | `Management_Dashboard/usuarios.html` |

### 8.5 Generic CRUD resources (80)

Each row covers five operations: `POST /<base>`, `GET /<base>`, `GET /<base>/:id`, `PUT /<base>/:id`, `DELETE /<base>/:id`. The wrapper exposes `crear`, `listar`, `obtener`, `actualizar`, and `eliminar` from `core/crud.js`.

| Resource | Actual base | Access | Wrapper | UI |
|---|---|---|---|---|
| Servicios de paquete | `/api/v1/servicios-paquete` | PUBLIC* | `serviciosPaquete.fetch.js` | `Management_Dashboard/paquetes.html` |
| Otrosíes | `/api/v1/otrosies` | PUBLIC* | `otrosies.fetch.js` | `Management_Dashboard/contratos.html` |
| Alertas de contrato | `/api/v1/alertas-contrato` | PUBLIC* | `alertasContrato.fetch.js` | `Management_Dashboard/contratos.html` |
| Programaciones de transporte | `/api/v1/programaciones-transporte` | PUBLIC* | `programaciones.fetch.js` | `Management_Dashboard/transporte.html`, Worker |
| Pasajeros | `/api/v1/pasajeros` | PUBLIC* | `pasajeros.fetch.js` | `Management_Dashboard/reservas.html` |
| Pagos | `/api/v1/pagos` | PUBLIC* | `pagos.fetch.js` | `Management_Dashboard/ventas-pagos.html` |
| Interacciones | `/api/v1/interacciones` | PUBLIC* | `interacciones.fetch.js` | `Management_Dashboard/clientes.html` |
| Plantillas de notificación | `/api/v1/plantillas-notificacion` | PUBLIC* | `plantillas.fetch.js` | `Management_Dashboard/notificaciones.html` |
| Configuración de notificaciones | `/api/v1/configuracion-notificaciones` | PUBLIC* | `configuracionNotif.fetch.js` | `Management_Dashboard/notificaciones.html` |
| Informes de envío | `/api/v1/informes-envio` | PUBLIC* | `informesEnvio.fetch.js` | `Management_Dashboard/notificaciones.html` |
| Informes de desempeño | `/api/v1/informes-desempeno` | PUBLIC* | `informesDesempeno.fetch.js` | `Management_Dashboard/desempeno.html` |
| Módulos | `/api/v1/modulos` | PUBLIC* | `modulos.fetch.js` | `Management_Dashboard/roles-permisos.html` |
| Permisos | `/api/v1/permisos` | PUBLIC* | `permisos.fetch.js` | `Management_Dashboard/roles-permisos.html` |
| Bitácora | `/api/v1/bitacora` | PUBLIC* | `bitacora.fetch.js` | `Management_Dashboard/auditoria.html` |
| Tokens de recuperación | `/api/v1/tokens-recuperacion` | PUBLIC* | `tokensRecuperacion.fetch.js` | `Management_Dashboard/auditoria.html` |
| Tokens revocados | `/api/v1/tokens-revocados` | PUBLIC* | `tokensRevocados.fetch.js` | `Management_Dashboard/auditoria.html` |

The `PUBLIC*` marker is a UI classification, not a backend claim. The routes are currently open because they lack `verificarToken` (G4). They must never be called from the public site.

### 8.6 Documented-only weather routes (not mounted)

Two weather routes appear in `SRS/specs/014-open-meteo/spec.md` and in the weather controller as `/api/paquetes-turisticos/:id/weather` and `/api/itinerarios/:id/weather`. If they followed the current business prefix they would be `/api/v1/...`, but neither form is **mounted** in `BACKEND/src/config/app.js`. They must not be used by the frontend.

| Method | Documented path | Mounted? | Frontend decision |
|---|---|---|---|
| GET | SRS `/api/paquetes-turisticos/:id/weather` (would-be API `/api/v1/paquetes-turisticos/:id/weather`) | No | Do not call. Build package weather from `/api/weather` plus the package destination. |
| GET | SRS `/api/itinerarios/:id/weather` (would-be API `/api/v1/itinerarios/:id/weather`) | No | Do not call. Build itinerary weather from `/api/weather` plus the itinerary destination. |

**Why they are excluded:**

- `app.js` mounts only `/api/weather` from `open_meteo/routes/WeatherRoutes.js`; it does not mount the nested business-resource routers.
- Calling an unmounted path returns the global 404 envelope, which would pollute the coverage ledger with false negatives.
- The business resources already expose the destination name, and the frontend owns the static destination-to-coordinate map. The nested routes add no capability that the frontend cannot reproduce with `/api/weather`.

**Phase 1 probe procedure (documentation only):**

1. Start the backend and send `GET /api/v1/paquetes-turisticos/1/weather` with a valid admin token.
2. Confirm the response is the global 404 `{ok:false,...}` envelope, not weather data.
3. Record the result in `docs/api-contract-notes.md` and mark both routes as `not-mounted`.
4. If a future backend change mounts them, they become an additive update, not a blocker for this frontend.

### 8.7 Coverage ledger (191/191)

This ledger is the single source of truth for the coverage claim. Each row maps a backend group to its matrix section and to a verification checkbox. The per-endpoint tables in 8.2–8.5 are the detail; this ledger proves the totals.

| # | Group | Ops | Matrix section | Verified |
|---|---|---:|---|---|
| 1 | Public, auth, catalog, weather | 9 | 8.2 | [ ] |
| 2 | Reportes | 3 | 8.3 | [ ] |
| 3 | Paquetes | 10 | 8.3 | [ ] |
| 4 | Itinerarios | 5 | 8.3 | [ ] |
| 5 | Actividades de itinerario | 2 | 8.3 | [ ] |
| 6 | Proveedores | 7 | 8.3 | [ ] |
| 7 | Servicios de proveedor | 2 | 8.3 | [ ] |
| 8 | Contratos | 6 | 8.3 | [ ] |
| 9 | Transportes | 5 | 8.3 | [ ] |
| 10 | Reservas | 8 | 8.3 | [ ] |
| 11 | Ventas | 6 | 8.3 | [ ] |
| 12 | Clientes | 11 | 8.4 | [ ] |
| 13 | Cliente-categorías | 4 | 8.4 | [ ] |
| 14 | PQR | 4 | 8.4 | [ ] |
| 15 | Categorías de interés | 2 | 8.4 | [ ] |
| 16 | Notificaciones | 4 | 8.4 | [ ] |
| 17 | Envíos de notificación | 2 | 8.4 | [ ] |
| 18 | Desempeño | 4 | 8.4 | [ ] |
| 19 | Encuestas | 3 | 8.4 | [ ] |
| 20 | Indicadores | 1 | 8.4 | [ ] |
| 21 | Roles | 8 | 8.4 | [ ] |
| 22 | Usuarios | 5 | 8.4 | [ ] |
| 23 | Generic CRUD (16 resources × 5) | 80 | 8.5 | [ ] |
| | **Total** | **191** | | **[ ]** |

**Count check:**

```text
9 + 54 + 48 + 80 = 191
specialized part 1 = 3+10+5+2+7+2+6+5+8+6 = 54
specialized part 2 = 11+4+4+2+4+2+4+3+1+8+5 = 48
generic CRUD        = 16 × 5 = 80
```

**Ledger rules:**

- A row may be checked only when its wrapper functions exist, its UI trigger exists, and a live request was observed in DevTools Network with the expected status.
- A checked row with an unauthenticated generic router still requires the admin-only UI guard. The check is about reachability, not about backend security.
- Any new backend operation discovered during Phase 1 is added as a new row and the total is updated. The plan's claim is 191 **as of this audit**.
- The API console (`Management_Dashboard/api-console.html`) must show the same 191 operations, grouped identically, so a reviewer can compare the ledger to the running tool.

**Machine-readable manifest requirement:**

`HTML/JavaScript_Fetch/endpoint-manifest.js` exports one array with 191 entries in the schema defined in 7.11 (`module`, `method`, `path`, `auth`, `permission`, `wrapper`, `ui`, `envelope`). The ledger table and the manifest are generated from the same audit, so their counts must match exactly; each `module` maps to one ledger group. A small Node script in `tools/verify-coverage.mjs` (run manually, not shipped to the browser) asserts `entries.length === 191` and that every `wrapper#function` exists in the wrapper files.

---

## 9. Weather feature specification

The weather card is a required product feature: after the user selects a destination and a date, the card shows current conditions or a forecast for that date, with a CSS animation that matches the condition.

### 9.1 Data source decision

| Item | Decision |
|---|---|
| Endpoint | `GET /api/weather` only. |
| Why not nested routes | They are documented but not mounted (8.6). |
| Location input | Static coordinate map keyed by the four seed destinations. |
| Date input | The date or date range chosen in the destination/date form; a single day uses the same value for both bounds. |
| Timezone | `America/Bogota` for all four seed destinations. |
| Units | Metric, as returned by Open-Meteo through the backend. |
| Cache | In-memory `Map` in `weather.fetch.js`, keyed by `latitude,longitude,startDate`, TTL 10 minutes. No `localStorage` cache, to avoid stale forecast data. |

### 9.2 Destination coordinate map

The catalog response does not include coordinates, so the frontend keeps a small, explicit map. Keys are normalized destination names (lowercase, no accents, trimmed). A destination not in the map shows a clear "clima no disponible para este destino" state instead of guessing coordinates.

```js
// core/weather-places.js
export const WEATHER_PLACES = {
  "cartagena":  { latitude: 10.391049, longitude: -75.479426, timezone: "America/Bogota" },
  "salento":    { latitude:  4.637400, longitude: -75.570600, timezone: "America/Bogota" },
  "san andres": { latitude: 12.584700, longitude: -81.700600, timezone: "America/Bogota" },
  "medellin":   { latitude:  6.244200, longitude: -75.581200, timezone: "America/Bogota" }
};
```

The normalize function strips accents with `String.prototype.normalize("NFD").replace(/\p{Diacritic}/gu, "")`, lowercases, and collapses whitespace. It is a pure function and is unit-testable without a browser.

### 9.3 Request contract

The backend query parameters are `latitude`, `longitude`, `timezone`, `startDate`, `endDate`, `forecastDays`, and `refresh`. `startDate` and `endDate` must be sent together: a single-date request sends the same value twice, and a range request sends both bounds. The card reads the first day for its main summary and may list the remaining days as a compact strip.

```text
GET /api/weather?latitude=<lat>&longitude=<lon>&timezone=America/Bogota&startDate=<YYYY-MM-DD>&endDate=<YYYY-MM-DD>
```

The fetch wrapper:

1. Resolves the destination to coordinates; returns `{state:"unsupported"}` if missing.
2. Validates both bounds as `YYYY-MM-DD`; if only one date was chosen, uses it for both `startDate` and `endDate`.
3. Calls the weather base URL through `core/http.js` with `auth:false` and the query parameters above.
4. Normalizes the weather envelope: success is `data`; failure is `{state:"error", message}`.
5. Reads the backend `status` (`available`, `partial`, `unavailable`), `forecastAvailability`, and `daily` from the normalized `data`.
6. Reads the condition category from `daily` and sets `data-weather` on the card (allowed: state attribute, not styling).
7. Returns one of: `{state:"ready", ...}`, `{state:"unavailable", recommendedCheckDate, ...}`, `{state:"unsupported"}`, `{state:"error", message}`.

`ready` means the backend returned `status:"available"` and a daily entry for the requested date. `partial` is treated as `ready` for the days that exist, with the backend notice shown. `unavailable` maps to the `unavailable` UI state; `recommendedCheckDate` is read from `forecastAvailability.recommendedCheckDate` and is never recomputed with a different value.

### 9.4 Forecast-horizon behavior

The seed packages are dated 2027, which is beyond the 16-day forecast horizon. The wrapper must not pretend to have a forecast.

| Backend result | UI state | Copy (Spanish) |
|---|---|---|
| Forecast for the requested date | `ready` | "Clima previsto para el <fecha>" plus temperature, condition, wind, humidity. |
| Date outside the future forecast horizon | `unavailable` | "El clima solo está disponible para los próximos 16 días." plus `recommendedCheckDate` and a link/button that sets the date input to that value. |
| Date in the past | `unavailable` | "La fecha ya pasó; elige una fecha futura." No weather request is useful. |
| Destination without coordinates | `unsupported` | "Aún no tenemos clima para este destino." |
| Network or envelope error | `error` | "No pudimos cargar el clima. Intenta de nuevo." plus a retry control. |
| Loading | `loading` | Skeleton text "Consultando el clima…" and `aria-busy="true"`. |

`recommendedCheckDate` comes from the backend's `forecastAvailability` object and is displayed verbatim; the frontend never recomputes it. For a far-future date the backend currently returns a re-check date near the requested date, so the UI labels it "Vuelve a consultar el <fecha>" rather than implying that weather is already available. It is never auto-applied without user action.

### 9.5 Condition categories and CSS animations

The backend returns one of eight categories. CSS keys off `[data-weather="<category>"]` on the weather card. JavaScript only writes the attribute; all motion is CSS.

| Category | Visual story | CSS animation | Reduced motion |
|---|---|---|---|
| `despejado` | Sun with slow rays | `weather-sun-spin` on a pseudo-element ring, 24s linear infinite | Static sun, no rotation |
| `nublado` | Two clouds drifting | `weather-cloud-drift` translateX, 18s ease-in-out infinite alternate | Static clouds |
| `niebla` | Layered translucent bands | `weather-fog-slide` opacity + translateX, 14s ease-in-out infinite alternate | Static bands at medium opacity |
| `llovizna` | Sparse short drops | `weather-drizzle-fall` translateY, 1.6s linear infinite, 4 drops | No drops; static cloud icon |
| `lluvia` | Dense diagonal drops | `weather-rain-fall` translateY + slight rotate, 1.1s linear infinite, 8 drops | No drops |
| `nieve` | Soft flakes swaying | `weather-snow-fall` translateY + sway, 3.5s linear infinite, 6 flakes | No flakes |
| `tormenta` | Rain plus periodic flash | `weather-storm-fall` 0.9s linear infinite; `weather-flash` opacity 0→0.35→0 at 6s | No flash; static storm icon |
| `desconocida` | Neutral card | No animation; neutral icon and "Condición no disponible" | Same |

**Implementation notes:**

- The animated elements are decorative and `aria-hidden="true"`. The text summary is the accessible source of truth.
- All keyframes live in `m04-weather-card.css` (the card molecule) or `o07-weather-section.css` (the section organism). They do not live in a token or base layer.
- `@media (prefers-reduced-motion: reduce)` disables every weather animation and freezes decorative elements.
- Animations use `transform` and `opacity` only. No layout-affecting properties.
- The card has a fixed minimum height so switching conditions does not shift the page.

### 9.6 Where the weather card appears

| Page | Trigger | Behavior |
|---|---|---|
| `index.html` (public home) | Destination + date form in the hero/search area | Shows the card below the form after both values exist. |
| `Main/paquete-detalle.html` | Package destination + travel date | Shows the card in the package summary sidebar. |
| `Personal_Dashboard/reservar.html` | Selected package + chosen date | Shows the card before confirmation so the user sees the expected weather. |
| `Management_Dashboard/clima.html` | Free destination select + date | Admin tool to check any seed destination, including `unavailable` and `error` states. |

### 9.7 Weather acceptance criteria

- [ ] Selecting each of the four seed destinations and a date within 16 days returns a `ready` card.
- [ ] Selecting a 2027 package date returns `unavailable` with a visible `recommendedCheckDate`.
- [ ] Selecting an unknown destination returns `unsupported` without a network call.
- [ ] Stopping the backend returns `error` with a retry control; no unhandled rejection appears in the console.
- [ ] Each of the eight categories sets the correct `data-weather` value and plays only its own animation.
- [ ] `prefers-reduced-motion: reduce` removes all weather motion.
- [ ] The card is keyboard reachable, the summary is announced, and decorative layers are hidden from assistive technology.
- [ ] No weather code uses `element.style`, `setTimeout`, `setInterval`, or `requestAnimationFrame`.
- [ ] The weather request appears in DevTools as `GET /api/weather?...` and is the only weather call per unique key within the cache TTL.

---

## 10. Dashboard specifications

All three dashboards share one shell: sidebar, top bar, role badge, session menu, and a content region. The shell is an Organism; the page-specific content is composed from Molecules and Organisms. No dashboard uses a client-side router. Each page is a real `.html` file, and navigation is ordinary links.

### 10.1 Shared dashboard shell

| Part | Spec |
|---|---|
| Sidebar | Role-filtered links only. Links the current role cannot use are not rendered. |
| Top bar | Page title, user name, role badge, "Cerrar sesión" button. |
| Session guard | `session.requireRole([...])` runs on load; on failure, redirect to `Login/login.html?motivo=sin-permiso`. |
| Expired token | Any `401` clears the session and redirects to login with `motivo=sesion-expirada`. |
| Permission display | Modules the JWT does not include are hidden, not disabled, to avoid dead ends. |
| Out-of-scope action | A visible inline panel explains that the action belongs to the executive area; no request is sent. |
| Empty state | Each table has a real empty state in Spanish, with no fabricated rows. |
| Loading state | `aria-busy="true"` and a text status; no spinner that depends on JS animation. |

### 10.2 Management Dashboard (`Administrador`)

The Management Dashboard is the only place with full coverage. Every page below is a real file under `Management_Dashboard/`.

| Page | Purpose | Primary endpoints | Forms / actions |
|---|---|---|---|
| `index.html` | Executive overview | `reportes/usuarios`, `reportes/reservas`, `reportes/proveedores`, `contratos/por-vencer`, `indicadores` | Read-only cards and a coverage link to the console. |
| `usuarios.html` | User administration | `usuarios` create/read/update, `roles` list | Create, edit, activate/deactivate. |
| `roles-permisos.html` | Roles and modules | `roles` create/read/update, `roles/:id/modulos`, `modulos`, `permisos` | Assign/remove modules, edit role, change state. |
| `clientes.html` | Client administration | `clientes` create/read/update, `clientes/:id/historial`, `interacciones`, `cliente-categorias`, `categorias-interes` | Create/edit, history, interaction, categories. |
| `proveedores.html` | Provider administration | `proveedores` create/read/update, `proveedores/:id/servicios`, `servicios-proveedor` | Create/edit provider, add/edit service, change states. |
| `contratos.html` | Contracts | `contratos` create/read/update, `contratos/por-vencer`, `otrosies`, `alertas-contrato` | Create/edit contract, register otrosí, review alerts. |
| `paquetes.html` | Packages | `paquetes` create/read/update, `paquetes/:id/estado`, `paquetes/:id/servicios`, `paquetes/:id/itinerarios`, `paquetes/:id/transportes`, `servicios-paquete` | Create/edit package, attach services, create itinerary, schedule transport, change state. |
| `itinerarios.html` | Itineraries | `itinerarios` list/get/update/state, `itinerarios/:id/actividades`, `actividades-itinerario` | Edit itinerary, add/edit/delete activities, change state. |
| `transporte.html` | Transport | `transportes` create/read/update/state, `programaciones-transporte` | Create/edit transport and schedules. |
| `reservas.html` | Reservations | `reservas` create/read/update/confirm/cancel, `reservas/:id/informe.pdf`, `reservas/:id/voucher/envio`, `pasajeros` | Create/edit, confirm, cancel, download PDF, send voucher, manage passengers. |
| `ventas-pagos.html` | Sales and payments | `ventas` create/read/update, `ventas/:id/pagos`, `ventas/:id/anulacion`, `ventas/:id/comprobante.pdf`, `pagos` | Create sale, register payment, void sale, download receipt. |
| `pqr.html` | PQR | `pqr` list, `pqr/:id/respuesta`, `pqr/:id/cierre` | Respond and close. |
| `notificaciones.html` | Notifications | `notificaciones/configuracion`, `notificaciones/plantillas`, `envios-notificacion`, `plantillas-notificacion`, `configuracion-notificaciones`, `informes-envio` | Edit config/templates, resend, inspect sends. |
| `desempeno.html` | Performance | `desempeno/*`, `reportes/*`, `informes-desempeno`, `encuestas/:id/categoria` | Generate/send report, categorize surveys. |
| `auditoria.html` | Audit | `reportes/usuarios`, `bitacora`, `tokens-recuperacion`, `tokens-revocados` | Read-only audit tables. |
| `clima.html` | Weather admin | `/api/weather` | Destination + date check with all weather states. |
| `perfil.html` | Own admin account | `GET /api/v1/usuarios/:id` (own `sub`) | Session details and own account data. |
| `api-console.html` | Endpoint console | All 191 operations | Purpose-built form per operation, grouped by module. Admin only. |

**API console rules:**

- It is not a generic "type any URL" tool. Each operation has a fixed method and path template, plus inputs only for path params, query params, and JSON body.
- It is admin-only and linked only from `Management_Dashboard/index.html`.
- It shows the normalized response envelope, status code, and timing.
- It blocks writes to `/auth/login`-style sensitive flows unless the admin explicitly confirms in the UI panel.
- It is the proof tool for 191/191 coverage; it is not part of the public site.

### 10.3 Personal Dashboard (`Cliente`)

The Personal Dashboard uses **only** own-data endpoints: `/clientes/me`, `/clientes/me/reservas`, `/clientes/me/pqr`, plus creating a reservation, creating a PQR, listing pending surveys, submitting a survey, and downloading an own reservation PDF. It never calls an admin list endpoint, even if the JWT happens to include broad permissions.

| Page | Purpose | Endpoints | Actions |
|---|---|---|---|
| `index.html` | Personal overview | `clientes/me`, `clientes/me/reservas`, `clientes/me/pqr`, `encuestas/pendientes` | Read-only summary of own data and pending surveys. |
| `perfil.html` | Own profile | `GET/PUT /clientes/me` | Edit own contact data. |
| `reservas.html` | Own reservations | `clientes/me/reservas`, `reservas/:id/informe.pdf`, `reservas/:id/cancelacion` | View own reservations, download own PDF, request cancellation for own reservation. |
| `reservar.html` | New reservation | `catalogo/paquetes`, `catalogo/paquetes/:id`, `catalogo/paquetes/:id/disponibilidad`, `reservas` | Choose package, date, travelers; see weather; create reservation. |
| `pqr.html` | Own PQR | `GET /clientes/me/pqr`, `POST /pqr` | Create and track own PQR. |
| `encuestas.html` | Surveys | `encuestas/pendientes`, `POST /encuestas` | Answer pending survey. |

**Own-data rules:**

- The page resolves the client id from `/clientes/me`, not from user input.
- Any URL that accepts a reservation id is checked against the ids returned by `/clientes/me/reservas` before the request is sent.
- A `403` from a cancellation is shown as "Esta reserva no se puede cancelar desde tu cuenta" with no retry loop.
- The Personal Dashboard never displays the admin navigation, even if the JWT includes admin modules.

### 10.4 Worker Dashboard (`Agente de viajes`)

The Worker Dashboard is **read-only** by product decision, even though some backend routes grant write permissions to the agent role. It is an operational view for the travel agent.

| Page | Purpose | Endpoints | Notes |
|---|---|---|---|
| `index.html` | Operational overview | `reservas`, `paquetes`, `itinerarios`, `programaciones-transporte` | Read-only counts and recent rows. |
| `agenda.html` | Agenda | `paquetes`, `itinerarios`, `transportes`, `programaciones-transporte` | Read-only schedule. |
| `reservas.html` | Reservation lookup | `reservas`, `reservas/:id`, `reservas/:id/informe.pdf` | Read-only; PDF download allowed. |
| `clientes.html` | Client lookup | `clientes`, `clientes/:id` | Read-only. |
| `ventas.html` | Sales lookup | `ventas`, `ventas/:id`, `ventas/:id/comprobante.pdf` | Read-only; receipt download allowed. |
| `notificaciones.html` | Notification status | `notificaciones/configuracion`, `notificaciones/plantillas`, `envios-notificacion` | Read-only. |
| `desempeno.html` | Performance view | `desempeno/retroalimentacion`, `indicadores`, `encuestas/pendientes` | Read-only. |
| `perfil.html` | Own worker account | Session data only (G6) | Own name, email, role, and session expiry. |

**Out-of-scope action pattern:**

Every write control that the product does not allow in the Worker Dashboard is rendered as an informational link, not a disabled button:

```text
Esta acción se realiza en el área ejecutiva (Management Dashboard).
```

The link points to the relevant Management page but does not bypass the role guard. If an agent opens it, the Management guard redirects to login with `motivo=sin-permiso`. No worker page sends a write request.

### 10.5 Role and permission matrix

`✓` = page is available; `—` = page is not rendered; `R` = read-only; `W` = read/write.

| Capability | Administrador | Agente de viajes | Cliente |
|---|---|---|---|
| Public site | ✓ | ✓ | ✓ |
| Login / registration | ✓ | ✓ | ✓ |
| Management Dashboard | W | — | — |
| API console | W | — | — |
| Personal Dashboard | — | — | W (own data) |
| Worker Dashboard | — | R | — |
| Weather card | ✓ | ✓ | ✓ |
| Users / roles | W | — | — |
| Clients | W | R | own only |
| Providers | W | — | — |
| Contracts | W | — | — |
| Packages / itineraries | W | R | public catalog |
| Transport | W | R | — |
| Reservations | W | R + PDF | create own, cancel own, PDF own |
| Sales / payments | W | R + PDF | — |
| PQR | W | — | create own, read own |
| Notifications | W | R | — |
| Performance / surveys | W | R | submit own |
| Audit | W | — | — |

**Guard implementation:**

- `session.requireRole(["Administrador"])` for Management.
- `session.requireRole(["Cliente"])` for Personal.
- `session.requireRole(["Agente de viajes"])` for Worker.
- Public pages do not require a role; they read the catalog publicly.
- The guard runs before any fetch that needs a token, to avoid noisy 401s.
- The role is read from the login response and the JWT payload; the UI does not trust a role stored only in the URL.

---

## 11. Phased implementation checklists

The phases are ordered. Do not start a phase until the previous phase's exit criteria are met. All work happens in `FRONTEND_REAL/`; `BACKEND/` and the existing `FRONTEND/` stay untouched.

### Phase 1 — Contract probe and baseline

- [ ] Start the backend: `cd BACKEND && npm run dev`.
- [ ] Confirm `GET http://localhost:3000/api/v1/catalogo/paquetes` returns `{ok:true,...}`.
- [ ] Confirm `GET http://localhost:3000/api/weather?latitude=10.391049&longitude=-75.479426&timezone=America/Bogota&startDate=<today>&endDate=<today>` returns `{success:true,...}`.
- [ ] Log in with the three demo users and record the role in each JWT.
- [ ] Probe both unmounted nested weather routes and record the 404 result.
- [ ] Probe one generic CRUD router without a token and record that it is open.
- [ ] Write `docs/api-contract-notes.md` with method, path, status, envelope, and notes for every probe.
- [ ] Export the 191-entry manifest from the audit.
- [ ] Exit criteria: every matrix row has a live or documented status, and the totals equal 191.

### Phase 2 — Scaffold and manifests

- [ ] Create `FRONTEND_REAL/` with the folder tree from section 4.
- [ ] Create the five HTML top-level folders and `HTML/JavaScript_Fetch/`.
- [ ] Create empty, valid `.html` files for every page in section 5.
- [ ] Create the CSS files for every Atom, Molecule, and Organism listed in section 4.
- [ ] Create `index.html` with one `<link rel="stylesheet">` per CSS file.
- [ ] Create the fetch wrapper files and the `core/` modules.
- [ ] Add `docs/design.md`, `docs/api-contract-notes.md`, and `docs/endpoint-coverage.md`.
- [ ] Exit criteria: the manifest check passes, and opening `index.html` shows the shell with no 404s for local assets.

### Phase 3 — Hallmark design gate

- [ ] Verify `~/.agents/skills/hallmark/SKILL.md` exists.
- [ ] If missing, run `npx skills add nutlope/hallmark@hallmark -g -y`.
- [ ] Run Hallmark's pre-flight and record the brief in `docs/design.md`.
- [ ] Decide the page rhythm, typography scale, spacing scale, and color usage for the three dashboards and the public site.
- [ ] Map every Hallmark token to an Atom custom property in `a01-root.css`.
- [ ] Reject any Hallmark output that requires a Templates, Pages, token, or base layer.
- [ ] Exit criteria: `docs/design.md` is complete, and every visual decision has a CSS owner.

### Phase 4 — CSS system

- [ ] Implement `a01-root.css` with brand variables, resets scoped to components, type scale, and spacing.
- [ ] Implement Atoms for buttons, inputs, labels, badges, icons, dividers, and text.
- [ ] Implement Molecules for form fields, cards, table rows, alerts, breadcrumbs, and pagination.
- [ ] Implement Organisms for header, footer, hero, catalog grid, package detail, weather card, dashboard shell, data table, and forms.
- [ ] Implement the CSS-only dropdowns, tabs, modals (via `:target` or checkbox pattern), and mobile menu.
- [ ] Implement responsive rules at 320, 375, 414, 768, 1024, and 1440 px.
- [ ] Implement focus styles, skip link, and reduced-motion rules.
- [ ] Exit criteria: every page renders without JS except for data placeholders, and the index link count equals the CSS file count.

### Phase 5 — Public pages

- [ ] Header with icon, "Tours Out Here", "Inicio", "Destinos" dropdown ("Catalogo", "Paquetes"), "Nosotros" dropdown ("Sobre nosotros", "Proveedores", "PQR").
- [ ] Hero with "Viajes increibles a precios creibles" and the large airplane passing through the letters.
- [ ] Destination/date form wired to the weather card.
- [ ] Home sections: featured packages, destinations, trust/process, and a clear login entry point.
- [ ] Catalog page with real `/catalogo/paquetes` data.
- [ ] Packages page with filters driven by query strings and real data.
- [ ] Package detail with availability, itinerary summary, and weather.
- [ ] About, Providers, and PQR public pages with real content and no fabricated claims.
- [ ] Exit criteria: all public pages work with the backend running and show honest empty/error states with it stopped.

### Phase 6 — Authentication

- [ ] Login page posts to `/auth/login`, stores the token and user, and redirects by role.
- [ ] Registration page posts to `/auth/registro` and shows backend validation errors inline.
- [ ] Password recovery posts to `/auth/recuperar`.
- [ ] Password reset posts to `/auth/restablecer` with the token from the link/query.
- [ ] Logout posts to `/auth/logout`, clears local session, and redirects to the public home.
- [ ] Session guard redirects unauthenticated users with the correct `motivo`.
- [ ] Exit criteria: the three demo users land on their correct dashboard, and an expired token produces one clean redirect.

### Phase 7 — Fetch layer

- [ ] `core/config.js` centralizes the two base URLs and the storage keys.
- [ ] `core/http.js` normalizes both envelopes and maps 401/403/404/422/500 to typed errors.
- [ ] `core/session.js` handles token storage, payload decode, role checks, and logout cleanup.
- [ ] `core/errors.js` defines user-facing Spanish messages.
- [ ] `core/pagination.js` reads `meta` and builds query strings.
- [ ] `core/format.js` formats dates, currency, and document types.
- [ ] `core/crud.js` generates the five generic operations.
- [ ] Every wrapper in section 8 exists and exports the named functions.
- [ ] `endpoint-manifest.js` contains exactly 191 entries.
- [ ] Exit criteria: `tools/verify-coverage.mjs` passes, and no wrapper calls `fetch` directly.

### Phase 8 — Dashboards

- [ ] Build the shared dashboard shell and guards.
- [ ] Build every Management page in 10.2, including the API console.
- [ ] Build every Personal page in 10.3 with own-data checks.
- [ ] Build every Worker page in 10.4 with read-only controls.
- [ ] Add the out-of-scope alert pattern to Worker pages.
- [ ] Add the empty, loading, error, and success states to every table and form.
- [ ] Exit criteria: each role sees only its dashboard, and the API console reports 191/191.

### Phase 9 — Weather

- [ ] Implement the coordinate map and normalization.
- [ ] Implement the weather wrapper with cache and all five states.
- [ ] Implement the card, all eight animations, and reduced-motion behavior.
- [ ] Wire the card into the four locations in 9.6.
- [ ] Verify the 2027 package date returns `unavailable` with `recommendedCheckDate`.
- [ ] Exit criteria: section 9.7 passes end to end.

### Phase 10 — QA, accessibility, and performance

- [ ] Run the JavaScript boundary audits from section 2 and fix every hit.
- [ ] Run the CSS layer audit and confirm only Atoms, Molecules, and Organisms exist.
- [ ] Run the index manifest check.
- [ ] Test keyboard-only navigation on every page.
- [ ] Test at all six breakpoints.
- [ ] Test with `prefers-reduced-motion` and with a screen reader.
- [ ] Check WCAG AA contrast for text, buttons, alerts, and focus rings.
- [ ] Confirm no fabricated data, metrics, testimonials, or provider records.
- [ ] Confirm no request is sent from a page the role cannot use.
- [ ] Exit criteria: every QA item is checked and documented in `docs/qa-checklist.md`.

### Phase 11 — Handoff

- [ ] Write `FRONTEND_REAL/README.md` with how to run the backend and open the site.
- [ ] Document the demo users and the role-to-dashboard mapping.
- [ ] Document the weather coordinate map and how to add a destination.
- [ ] Document the coverage ledger and the API console.
- [ ] List known backend gaps from section 3.5 and their UI workarounds.
- [ ] Confirm `BACKEND/` and `FRONTEND/` have no changes.
- [ ] Exit criteria: a reviewer can run the site from a clean checkout using only the README.

---

## 12. Acceptance criteria and definition of done

The frontend is done when all of the following are true. This section is the contract for the final review.

### 12.1 Functional

- [ ] Public home, catalog, packages, package detail, about, providers, and PQR pages work against the live backend.
- [ ] Login, registration, recovery, reset, and logout work for all three demo users.
- [ ] Each role lands on its correct dashboard and cannot open another role's dashboard.
- [ ] The Management Dashboard and API console cover all 191 operations.
- [ ] The Personal Dashboard uses only own-data endpoints and own reservation ids.
- [ ] The Worker Dashboard is read-only and shows the executive-area alert for out-of-scope actions.
- [ ] The weather card works for the four seed destinations and handles all five states.
- [ ] Every table and form has empty, loading, error, and success states in Spanish.

### 12.2 Coverage

- [ ] The 191-entry manifest matches the ledger totals: 9 + 54 + 48 + 80.
- [ ] Every endpoint in the matrix has a wrapper function and a UI trigger.
- [ ] A live request was observed for every ledger row.
- [ ] The unmounted weather routes are documented as excluded and are not called.
- [ ] The generic CRUD routers are reachable from the admin UI only.

### 12.3 Code and structure

- [ ] All JavaScript is under `HTML/JavaScript_Fetch/`.
- [ ] No JavaScript styles, animates, or builds UI structure.
- [ ] CSS contains only Atoms, Molecules, and Organisms.
- [ ] `index.html` has exactly one `<link rel="stylesheet">` per CSS file.
- [ ] HTML pages live only in the five allowed top-level folders.
- [ ] `BACKEND/` and `FRONTEND/` are unchanged.
- [ ] No build step, framework, CDN, or library is present.

### 12.4 Design

- [ ] Hallmark was installed and used; `docs/design.md` records the brief and decisions.
- [ ] The Midnight & Gold direction from `FRONTEND/` is respected without copying its Templates or Pages layer.
- [ ] The header matches the required links and dropdown labels.
- [ ] The hero uses "Viajes increibles a precios creibles" with the airplane passing through the letters.
- [ ] The weather animations match the eight categories and respect reduced motion.
- [ ] The three dashboards share a shell but have distinct, role-appropriate content.

### 12.5 Accessibility and quality

- [ ] WCAG AA contrast passes.
- [ ] Keyboard navigation reaches every interactive element.
- [ ] Focus is visible and the skip link works.
- [ ] Decorative weather layers are `aria-hidden="true"`.
- [ ] `prefers-reduced-motion` disables weather motion.
- [ ] Responsive behavior passes at 320, 375, 414, 768, 1024, and 1440 px.
- [ ] No console errors on any page.
- [ ] No fabricated data anywhere.

### 12.6 Final verification commands

```bash
# Run from FRONTEND_REAL/.
# 1. JavaScript boundary
grep -R "\.style\." HTML/JavaScript_Fetch
grep -R "requestAnimationFrame\|setInterval\|setTimeout" HTML/JavaScript_Fetch
grep -R "innerHTML" HTML/JavaScript_Fetch
grep -R "fetch(" HTML/JavaScript_Fetch | grep -v "core/http.js"

# 2. CSS layers
find CSS -type d | sort
# must contain only atoms, molecules, organisms (and their files)

# 3. Index manifest
css_count=$(find CSS -name '*.css' | wc -l)
link_count=$(grep -c '<link rel="stylesheet"' index.html)
test "$css_count" -eq "$link_count" && echo "manifest OK"

# 4. Coverage
node tools/verify-coverage.mjs
```

---

## 13. Risks, assumptions, and appendices

### 13.1 Risk register

| Risk | Impact | Mitigation |
|---|---|---|
| Generic CRUD routers are unauthenticated. | A malicious user could call them directly. | The frontend never calls them from public pages; the admin UI is guarded. The plan documents this as a backend gap, not something the frontend can fix without changing the backend. |
| Seed packages are dated 2027. | Weather is unavailable for the real package dates. | Implement the `unavailable` state with `recommendedCheckDate`; never invent a forecast. |
| Catalog data lacks coordinates. | Weather cannot be derived from the catalog alone. | Use the explicit four-destination map; show `unsupported` for unknown destinations. |
| Broad Cliente permissions in the seed. | A client token may be able to call admin endpoints. | Personal Dashboard uses own-data endpoints only and checks its own reservation ids; it never renders admin links. |
| No `/usuarios/me`. | A client cannot read its own user record from that route. | Use `/clientes/me` for own profile data; admin user pages use `/usuarios/:id`. |
| Nested weather routes are documented but not mounted. | A developer may build against them and get 404s. | Section 8.6 excludes them explicitly and the contract probe records the 404. |
| Hallmark output may imply a token or pages layer. | It would violate the CSS rule. | Tokens are mapped into `a01-root.css`; Hallmark page patterns are translated into Organisms, never copied as a layer. |
| JavaScript may drift into UI logic. | It would violate the core rule. | The boundary section and the grep audits are part of the definition of done. |
| Large page count may hide missing coverage. | A route could be forgotten. | The 191-entry manifest, the ledger, and the API console are three independent checks. |
| Weather animations may hurt accessibility. | Motion-sensitive users could be uncomfortable. | Reduced-motion rules are mandatory and tested. |

### 13.2 Assumptions

- The backend runs locally at `http://localhost:3000` with the default port.
- CORS stays enabled globally, so the static frontend can call the API from another local port.
- The seed data is applied, including the three demo users and the four destinations.
- `America/Bogota` is correct for all four seed destinations.
- The frontend is served by any static file server; no backend route serves the HTML.
- The Hallmark CLI can install the skill globally; if not, the manual path is acceptable.
- Backend validation messages are safe to display after normalization.

### 13.3 Appendix A — Wrapper file list

`HTML/JavaScript_Fetch/` contains one wrapper per resource group, plus `core/` and this minimum set:

```text
core/config.js
core/http.js
core/session.js
core/errors.js
core/pagination.js
core/format.js
core/crud.js
core/weather-places.js
endpoint-manifest.js

auth.fetch.js
catalogo.fetch.js
weather.fetch.js
reportes.fetch.js
paquetes.fetch.js
itinerarios.fetch.js
actividades.fetch.js
proveedores.fetch.js
serviciosProveedor.fetch.js
contratos.fetch.js
transportes.fetch.js
reservas.fetch.js
ventas.fetch.js
clientes.fetch.js
clienteCategorias.fetch.js
pqr.fetch.js
categoriasInteres.fetch.js
notificaciones.fetch.js
enviosNotificacion.fetch.js
desempeno.fetch.js
encuestas.fetch.js
indicadores.fetch.js
roles.fetch.js
usuarios.fetch.js
serviciosPaquete.fetch.js
otrosies.fetch.js
alertasContrato.fetch.js
programaciones.fetch.js
pasajeros.fetch.js
pagos.fetch.js
interacciones.fetch.js
plantillas.fetch.js
configuracionNotif.fetch.js
informesEnvio.fetch.js
informesDesempeno.fetch.js
modulos.fetch.js
permisos.fetch.js
bitacora.fetch.js
tokensRecuperacion.fetch.js
tokensRevocados.fetch.js
```

### 13.4 Appendix B — Demo data and roles

| Role | Email | Password | Dashboard |
|---|---|---|---|
| Administrador | `admin@tourmanager.com` | `Demo1234!` | `Management_Dashboard/` |
| Agente de viajes | `agente@tourmanager.com` | `Demo1234!` | `Worker_Dashboard/` |
| Cliente | `cliente@tourmanager.com` | `Demo1234!` | `Personal_Dashboard/` |

Seed destinations and weather coordinates:

| Destination | Latitude | Longitude | Timezone |
|---|---:|---:|---|
| Cartagena | 10.391049 | -75.479426 | `America/Bogota` |
| Salento | 4.637400 | -75.570600 | `America/Bogota` |
| San Andrés | 12.584700 | -81.700600 | `America/Bogota` |
| Medellín | 6.244200 | -75.581200 | `America/Bogota` |

### 13.5 Appendix C — Decision log

| Decision | Rationale |
|---|---|
| New `FRONTEND_REAL/` folder. | Keeps the existing style reference intact and gives the real build a clean root. |
| No Provider Dashboard. | The backend has no provider role; provider records are admin-managed. |
| Management = Administrador, Personal = Cliente, Worker = Agente de viajes. | Matches the seeded roles and permissions. |
| Management Dashboard plus API console for coverage. | Purpose-built forms keep everyday tasks usable; the console guarantees every operation is reachable. |
| Personal Dashboard uses only own-data endpoints. | Honors the product intent despite broad Cliente permissions in the seed. |
| Worker Dashboard is read-only. | Product decision, even where the backend would allow writes. |
| Weather uses only `/api/weather`. | The nested routes are not mounted. |
| Static coordinate map for four destinations. | Catalog data has no coordinates; the map is explicit and auditable. |
| Brand variables live in `a01-root.css`. | Satisfies Hallmark's token discipline without adding a forbidden token layer. |
| Plan written in English, UI copy in Spanish. | Keeps the engineering spec precise while honoring the product language. |

### 13.6 Appendix D — Glossary

| Term | Meaning |
|---|---|
| Operation | One method + path pair counted in the 191 total. |
| Wrapper | A named function in `HTML/JavaScript_Fetch/` that calls one operation. |
| Envelope | The JSON shape returned by the backend (`ok` or `success`). |
| Own-data endpoint | A `/clientes/me*` route that returns only the authenticated client's data. |
| PUBLIC* | No token required by the code, but treated as admin-only in the UI. |
| Ready / unavailable / unsupported / error | The four non-loading weather states. |
| `recommendedCheckDate` | The backend's suggested date to re-check when the requested date is outside the forecast horizon; displayed verbatim. |
| API console | The admin-only page that exposes all 191 operations with purpose-built forms. |
| Coverage ledger | The grouped proof table for all 191 operations, used at final review. |
| Hallmark | The design skill that decides page rhythm and visual structure, installed before Phase 3. |

---

**End of plan.** No frontend code has been created. The next action is Phase 1, after approval of this plan.
