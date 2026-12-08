# API contract notes

Observed against the running backend (`npm start` in `BACKEND/`, `http://localhost:3000`) on 2026-12-05.

## Backend changes (made with the owner's permission, 2026-12-05)

Plan rule R8 (backend untouched) was lifted by the project owner to fix the defects below. Every change targets the real schema in `Parametrizacion/agencia_viajes.sql`, which matches the live database.

| File | Change |
|---|---|
| `src/config/app.js` | Serves `FRONTEND/` as static files from `/`, after the API routes, so `npm start` serves the whole site on one origin |
| `src/services/ClientesServices.js` | `/clientes/me/reservas` and `/clientes/:id/historial` read `created_at` and `valor_total` (aliased as `fecha_reserva` and `total`) instead of non-existent columns. This fixes two 500 errors |
| `src/services/IndicadoresServices.js` | `/indicadores` uses `created_at` and `valor_total`, and counts packages with `estado = 'publicado'` (it previously checked `'activo' OR 1`, which never matches) |
| `src/services/DesempenoServices.js` | Report by period uses `created_at` and `valor_total`. Feedback reads `calificacion_general` and `fecha`, and filters by `categoria`. Reports are stored with `titulo` and a computed `metricas` JSON (the reservation summary for the period) instead of non-existent columns |
| `src/services/EncuestasServices.js` | Survey create, list and categorize use `calificacion_general`, the optional per-area ratings, `anonima` and `fecha`. A second survey for the same reservation returns 409 instead of 500 |
| `src/services/CategoriasInteresServices.js` | The table only has `nombre`. List and create no longer touch `descripcion` or `estado`, and a duplicate name returns 409 |
| `src/services/EnviosNotificacionServices.js` | List joins the template for `tipo`, maps the `enviado`/`fallido` filters to the `exito`/`fallo` enum, and reads `error` and `fecha`. There is no mail server, so resend records the attempt (`intentos + 1`) and says so instead of inserting an invalid row |

Verified by calling every read-only service method against the live database (no SQL errors remain) and by checking every `INSERT` and `UPDATE` column list against the schema.

## Response envelopes

`core/http.js` normalizes three envelopes into one result: `{ ok, status, data, meta, mensaje, error, ms }`.

| Envelope | Used by | Success | Error |
|---|---|---|---|
| main | auth, catálogo, and the specialized `/api/v1` routers | `{ ok: true, mensaje, data, meta }` | `{ ok: false, error: { codigo, mensaje, detalles } }` |
| crud | Generic CRUD routers (pagos, permisos, plantillas, bitácora, tokens…) | `{ success: true, message, data }`, with **camelCase** fields | `{ success: false, message }`, or a bare `{ message }` on a 500 |
| weather | `GET /api/weather` | `{ success: true, message, data: { status, forecastAvailability, daily, locations, attribution… } }` | `{ success: false, message, data: { error } }` (400 on bad coordinates) |

The plan expected camelCase fields only from the weather API. The generic CRUD routers use them too. The admin tables for these resources declare their columns in HTML (`<th data-field>`) and a row template (`<template data-role="fila">`); `core/bind.js` reads those declared columns and clones the row template (it does not auto-generate columns).

## Defects found (backend)

1. ~~`GET /api/v1/clientes/me/reservas` returns 500.~~ **Fixed** (see above). The response is `{ reservas: [...], cliente }` with `id_reserva, codigo, estado, fecha_reserva, total, paquete, id_paquete`.
2. **`GET /encuestas/pendientes` is not per-client.** It lists every survey whose `categoria IS NULL`, across all clients. Showing it to a client would leak other clients' comments, so the Personal Dashboard does not call it (G12). Clients rate their own reservations from the `/clientes/me/reservas` list instead. The endpoint is still used read-only on the Worker and Management *Desempeño* pages.
3. **`POST /encuestas` and `POST /reservas` take `id_cliente` from the body.** They do not derive it from the token, unlike `POST /pqr`. The Personal Dashboard sends the client's own `id_cliente` from `GET /clientes/me` and checks the reservation against the client's own list before sending.
4. **`POST /auth/recuperar` prints the plain recovery token to the server console** (`[AUTH] Token de recuperacion…`). That is convenient in development but should not ship. The page always shows the same neutral message.
5. **`GET /clientes/me/pqr` does not return the response text.** It returns `fecha_respuesta` but not `respuesta`, so clients see that a PQR was answered but cannot read the answer.
6. **Nested weather routes are not mounted.** `/api/paquetes-turisticos/:id/weather`, `/api/v1/paquetes/:id/weather`, and `/api/itinerarios/:id/weather` return 404 `RUTA_NO_ENCONTRADA`. All weather goes through `GET /api/weather` with coordinates from `core/weather-places.js`.
7. **Unauthenticated generic routers (G4, confirmed).** `/servicios-paquete`, `/bitacora`, `/programaciones-transporte`, `/tokens-*`, and other generic routes answer 200 without a token. The UI only calls them from guarded admin and agent pages and marks them "Ruta sin token en el backend (hallazgo G4)". `/usuarios` correctly returns 401 without a token.

## Data facts the UI relies on

- Catalog list `meta`: `{ total, pagina, limite, devueltos, totalPaginas, hayPaginaSiguiente, hayPaginaAnterior }`.
- Catalog detail: `itinerarios[]` (without activities) and `servicios[] { tipo, descripcion, precio_incluido, nombre_servicio_proveedor }`. There are no coordinates, so weather uses the four-destination map (Cartagena, Salento, San Andrés, Medellín). Any other destination shows the `unsupported` state.
- Disponibilidad: `{ capacidad_maxima, pasajeros_registrados, cupos_disponibles }`.
- Weather `daily[]`: `date, temperatureMax, temperatureMin, precipitationProbabilityMax, precipitationSum, windSpeedMax, weatherCode, condition, category, advisory, travelNote, outdoorActivityRecommended`. There is **no humidity field**, so the card shows rain probability, precipitation, and wind instead.
- Seed packages depart in 2027, beyond the 16-day window. The response has `status: "unavailable"`, `motivo: "lejano"`, and `recommendedCheckDate`, and the card says when to check again. No forecast is ever invented.
- Login and registro both return `{ token, usuario: { id_usuario, nombre_completo, correo, rol } }`. The JWT payload carries `sub`, `rol`, `permisos[]`, and `exp`.
- Logout revokes the token server-side. A revoked token gets 401, and `core/http.js` clears the session and sends the user to `login.html?motivo=sesion-expirada`.

## Verification status

| Area | Status |
|---|---|
| Public catalog, detail, availability, weather (ready, unavailable, error) | Verified live |
| Registro (new client), login redirect by role, guards, logout and revocation | Verified live with a test client (`Prueba QA Frontend`, a `qa.frontend.*@example.com` address) |
| Personal: perfil read and update, PQR create and list, reservar (package, cupos, weather) | Verified live. Reservation **submit** was not exercised, to avoid using a seat on a seed package |
| Personal: mis reservas, encuestas, resumen | Verified live after the backend fix (empty state for the test client) |
| Management and Worker dashboards | Layout, guards, and error states verified with the backend blocked. Live data needs the admin and agent demo password, which was not available (the seed hash does not match `Demo1234!`) |
