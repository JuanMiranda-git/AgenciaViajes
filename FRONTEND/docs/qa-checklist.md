# QA checklist

## Quiet Luxury restyle (2026-12-06)

Style-only change: CSS plus presentational markup in `index.html`, `catalogo.html` and `nosotros.html`. See `design.md`.

| Check | Result |
|---|---|
| Attribute diff of all 43 pages (every `id`, `name`, `data-*`, `href`, form, field, script) against the pre-restyle snapshot | Pass: nothing removed or renamed. Added: decorative folio paragraphs (`aria-hidden`), two plain links, one heading id |
| No JavaScript file changed; no backend file changed | Pass |
| `node tools/verify-coverage.mjs` | Pass: 191/191 |
| Plan audits (`.style.`, timers, `innerHTML`, `fetch(` outside `core/http.js`, `className` or `classList`, 38 CSS = 38 links, no `@import` or `style=`) | Pass |
| No `backdrop-filter`; no translucent surface; no drop shadow on components (one solid 1px line under the dropdown; the decorative weather drawing keeps its shading) | Pass |
| Home weather search through the new bar (Salento): card `ready` | Pass |
| Catalogue filter through the new bar (`destino=Salento`): 1 row, URL synced | Pass |
| Package detail: state `ready`, 3 numbered services | Pass |
| Sign-in, then the Personal Dashboard; desktop shell scrolls only the work area; mobile flows | Pass |
| `:focus-visible` on search bar fields (2px outline) | Pass |
| No horizontal overflow and no console errors at 320, 390, 768, 1024, 1440 (public and client pages) | Pass |
| Hallmark sloplint, 43 pages | Pass: 0 FAIL, 0 WARN |
| Management and Worker dashboards with live data | **Pending**: needs the demo password (layout shares the verified shell) |

## Functional build (2026-12-05)

Results from 2026-12-05. **Pass** means checked. **Pending** means it needs the demo admin or agent password, or a backend fix.

## Plan audits (section 12.6)

| Check | Result |
|---|---|
| `grep -R "\.style\." HTML/JavaScript_Fetch` | Pass: no matches |
| `grep -R "requestAnimationFrame\|setInterval\|setTimeout" HTML/JavaScript_Fetch` | Pass: no matches. The request timeout uses `AbortSignal.timeout` |
| `grep -R "innerHTML" HTML/JavaScript_Fetch` | Pass: no matches |
| `fetch(` outside `core/http.js` | Pass: no matches |
| No `className` or `classList` in JS | Pass |
| CSS folders are only `01_atoms`, `02_molecules`, `03_organisms` | Pass |
| CSS files equal `<link>` tags in `index.html` | Pass: 38 = 38, same block on every page |
| No `@import`, no `style=`, no inline `<script>` | Pass |
| `node tools/verify-coverage.mjs` | Pass: 191/191 entries, wrappers exist, screens exist |
| `BACKEND/` changes | Limited to the fixes listed in `api-contract-notes.md`, made with the owner's permission |

## Functional (live backend)

| Flow | Result |
|---|---|
| Home: weather today (Cartagena), package rows from the catalog | Pass |
| Catalog filters, URL-synced query, pagination controls | Pass |
| Package detail: services, itinerary, cupos, weather `unavailable` for 2027 with a "check again" date | Pass |
| Package detail with a missing or unknown id: error view | Pass |
| Registro with client validation, then server validation, then session, then Personal Dashboard | Pass |
| Guards: client sent away from Management and Login to their own panel, guest sent to login with a reason | Pass |
| Personal perfil: load, save, backend validation message (`celular` must be 10 digits) | Pass |
| Personal PQR: create, then the list refreshes | Pass |
| Personal reservar: package, cupos, weather | Pass. Submit not exercised |
| Personal mis reservas, encuestas, resumen | Pass (after the backend fix) |
| Site served by the backend at `http://localhost:3000/` (CSS, JS, images and fonts with the right MIME types; unknown paths get JSON 404s) | Pass |
| Logout revokes the token, and the next call gets 401 and returns to login | Pass |
| Management (18 pages) and Worker (8 pages) with real data | **Pending**: needs the demo password |

## Layout and accessibility

| Check | Result |
|---|---|
| No horizontal overflow at 320, 375, 414, 768, 1024, 1280, 1440 (public); 375 and 1280 (dashboards) | Pass |
| No console errors (other than API 4xx and 5xx responses) | Pass |
| Skip link, `:focus-visible`, labelled controls, `aria-live` regions | Pass (static review) |
| Weather layers `aria-hidden`, frozen under `prefers-reduced-motion` | Pass |
| Hero airplane animation disabled under reduced motion | Pass |
| WCAG AA contrast | Pass for the palette pairs in `a01-root.css` (gold only on midnight, olive for gold-toned text on paper). Not measured with a tool on every state |
| Keyboard walk-through of every page | **Pending**: manual pass recommended |
