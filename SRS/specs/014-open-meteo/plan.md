# Plan de implementación — Clima con Open-Meteo

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `014-open-meteo`
- **Rama de feature**: `014-open-meteo`
- **Fecha de creación**: 2026-12-01
- **Estado**: Draft
- **Fuente**: `SRS/specs/014-open-meteo/spec.md`

## Resumen

Integra el clima de Open-Meteo en la API para consultar el pronóstico por coordenadas, por paquete turístico y por itinerario, sin romper cotizaciones ni reservas cuando el proveedor falle.

## Historias de usuario

- Historia 1 — Consultar el clima por coordenadas (Prioridad: P1) · HU-CLI-01
- Historia 2 — Consultar el clima de un paquete turístico (Prioridad: P1) · HU-CLI-02
- Historia 3 — Consultar el clima de un itinerario (Prioridad: P1) · HU-CLI-03
- Historia 4 — Consultar varias ubicaciones en una sola petición (Prioridad: P2) · HU-CLI-04
- Historia 5 — Gestionar el horizonte de pronóstico (Prioridad: P1) · HU-CLI-05
- Historia 6 — Reutilizar la caché y forzar actualización (Prioridad: P2) · HU-CLI-06
- Historia 7 — Degradar sin romper cotizaciones ni reservas (Prioridad: P1) · HU-CLI-07
- Historia 8 — Interpretar códigos WMO y avisos operativos (Prioridad: P1) · HU-CLI-08
- Historia 9 — Mantener la compatibilidad del CRUD de paquetes (Prioridad: P1) · HU-CLI-09
- Historia 10 — Operar la migración y cumplir la atribución (Prioridad: P2) · HU-CLI-10

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/014-open-meteo/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Destino, PaqueteTuristico (extensión), Itinerario / ActividadItinerario, PronosticoClima, UbicacionClima, DiaClima, EntradaCache, ErrorClima) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

### 3. Implementación del backend (capas)
Implementar siguiendo la arquitectura del proyecto (ruta → controlador → servicio → modelo):
- Rutas: montar endpoints bajo el prefijo definido por la spec (`/api/weather`, `/api/paquetes-turisticos/:id/weather`, `/api/itinerarios/:id/weather`) con validación de parámetros.
- Controladores: parsear entrada, delegar al servicio y responder con el formato `{ ok, data, meta/error }`.
- Servicios: aplicar reglas de negocio, validaciones y transiciones de estado descritas en la spec.
- Modelos: consultas SQL parametrizadas y manejo de restricciones de integridad.

### 4. Reglas de negocio y seguridad
Aplicar las reglas de negocio propias del módulo (validaciones, unicidad, estados, cálculos) y los controles transversales: autenticación JWT donde corresponda, autorización por permisos/rol, y registro en bitácora para operaciones sensibles.

### 5. Integración y montaje en la aplicación
Registrar las rutas del módulo en `BACKEND/src/config/app.js` siguiendo el patrón existente, verificar el arranque del servidor y la resolución correcta de rutas.

### 6. Pruebas y verificación
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/014-open-meteo/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| GET | `/api/weather` | Clima por coordenadas | HU-CLI-01, HU-CLI-04 |
| GET | `/api/paquetes-turisticos/:id/weather` | Clima del destino del paquete | HU-CLI-02 |
| GET | `/api/itinerarios/:id/weather` | Clima del itinerario y sus paradas | HU-CLI-03 |

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `b1ddab3` | feat(014): open-meteo - cliente, normalizador, cache, destinos, coordinacion y pruebas |
| `f877731` | feat(014-open-meteo): clima con Open-Meteo |
| `86cf27b` | Update README to README.md |
| `186986d` | Rename README to README.md |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Clima del destino en la portada, en la ficha del paquete y en el paso 2 de la reserva, y la consulta de clima del administrador.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `index.html` | Público | `pages/home.page.js` + `core/weather-view.js` | Barra «Destino, Desde, Hasta, Consultar» y tarjeta del clima |
| `HTML/Main/paquete-detalle.html` | Público | `pages/paquete-detalle.page.js` + `core/weather-view.js` | Clima del destino del paquete |
| `HTML/Personal_Dashboard/reservar.html` | Cliente | `pages/personal-reservar.page.js` | Paso 2 «El clima en esas fechas» |
| `HTML/Management_Dashboard/clima.html` | Administrador | `pages/mgmt-clima.page.js` | Consulta por destino o por coordenadas, casilla `refresh` |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-CLI-01 Consultar por coordenadas | Gestión › Clima | `weather.obtenerClima` (`latitude`, `longitude`, `forecastDays`) |
| HU-CLI-02 Clima del paquete | Ficha del paquete y Personal › Reservar | `weather.obtenerClima` + `core/weather-places.js` |
| HU-CLI-03 Clima del itinerario | No consumido: la ruta anidada responde 404 | — (pendiente) |
| HU-CLI-04 Varias ubicaciones | La interfaz consulta una ubicación por petición | — (pendiente) |
| HU-CLI-05 Pronóstico no disponible | Estado `unavailable` con la fecha para volver a consultar | `weather.obtenerClima` |
| HU-CLI-06 Caché y refresco | Casilla `refresh` en Gestión › Clima; caché en memoria de 10 min en el navegador | `weather.obtenerClima` |
| HU-CLI-07 Error del proveedor | Estado `error` con «Reintentar»; nunca bloquea la reserva | `weather.obtenerClima` |
| HU-CLI-08 Condición y recomendación | Atributo `data-weather` (despejado, nublado, niebla, llovizna, lluvia, nieve, tormenta, desconocida) y texto de aviso | `weather.obtenerClima` |
| HU-CLI-09 Límites del proveedor | Solo backend | — |
| HU-CLI-10 Atribución | Línea «Datos: Open-Meteo, licencia CC BY 4.0» en la tarjeta y en el pie | — |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (1 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `weather.obtenerClima` | GET | `/api/weather` | PUBLIC | `weather.fetch.js#obtenerClima` | `Main/paquete-detalle.html`, `Management_Dashboard/clima.html`, `Personal_Dashboard/reservar.html`, `index.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`weather.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `index.html`, `HTML/Main/paquete-detalle.html`, `HTML/Personal_Dashboard/reservar.html`, `HTML/Management_Dashboard/clima.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- `core/weather-places.js` traduce los destinos (Cartagena, Salento, San Andrés, Medellín) a coordenadas.
- Estados de la tarjeta: `idle`, `loading`, `ready`, `unavailable`, `unsupported`, `error`.
- Solo se usa `/api/weather`; la respuesta llega con el sobre `weather` y `http.js` la normaliza.

## B.7 Limitaciones y pendientes

- Las rutas anidadas de clima (`/api/paquetes-turisticos/:id/weather`, `/api/itinerarios/:id/weather`) no están montadas y responden 404; la interfaz usa solo `/api/weather` (HU-CLI-03 pendiente).
- Los campos de coordenadas son numéricos, así que no se pueden pedir varias ubicaciones a la vez (HU-CLI-04 pendiente).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. La única operación de esta especificación tiene wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
