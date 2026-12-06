# Plan de implementación — Gestión de acceso

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `003-gestion-acceso`
- **Rama de feature**: `003-gestion-acceso`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/003-gestion-acceso/spec.md`

## Resumen

Controla el ingreso de administradores y clientes con correo y contraseña, el registro de nuevos clientes y la recuperación de la contraseña por correo. Actores: Administrador, Cliente, Visitante.

## Historias de usuario

- Historia 1 — Iniciar sesión (Prioridad: P1) · HU-16
- Historia 2 — Cerrar sesión (Prioridad: P1) · HU-17
- Historia 3 — Solicitar la recuperación de contraseña (Prioridad: P1) · HU-18
- Historia 4 — Restablecer la contraseña (Prioridad: P1) · HU-19
- Historia 5 — Registrarme como cliente (Prioridad: P1) · HU-20

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/003-gestion-acceso/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (TokenRecuperacion) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/003-gestion-acceso/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE autenticar a los usuarios con correo y contraseña y entregar un token JWT con su rol y permisos. *(RF-ACC-01 · HU-16)*
- **FR-002**: El sistema DEBE rechazar con un mensaje genérico el ingreso de usuarios no registrados o con contraseña incorrecta. *(RF-ACC-02 · HU-16)*
- **FR-003**: El sistema DEBE bloquear temporalmente un correo tras 5 intentos fallidos en 15 minutos y rechazar cuentas inactivas o bloqueadas. *(RF-ACC-03 · HU-16)*
- **FR-004**: El sistema DEBE dirigir a cada usuario a la página inicial de su rol. *(RF-ACC-04 · HU-16)*
- **FR-005**: El sistema DEBE invalidar el token del usuario al cerrar sesión y redirigirlo a la pantalla de inicio de sesión. *(RF-ACC-05 · HU-17)*
- **FR-006**: El sistema DEBE generar y enviar al correo registrado un enlace de recuperación con código de un solo uso y vigencia de 30 minutos. *(RF-ACC-06 · HU-18)*
- **FR-007**: El sistema DEBE responder con el mismo mensaje exista o no el correo. *(RF-ACC-07 · HU-18)*
- **FR-008**: El sistema DEBE invalidar los enlaces anteriores al generar uno nuevo. *(RF-ACC-08 · HU-18)*
- **FR-009**: El sistema DEBE permitir definir una nueva contraseña con un enlace vigente, exigiendo que la confirmación coincida. *(RF-ACC-09 · HU-19)*
- **FR-010**: El sistema DEBE aplicar la política de complejidad de contraseña (8–50 caracteres, mayúscula, minúscula, número y carácter especial). *(RF-ACC-10 · HU-19)*
- **FR-011**: El sistema DEBE rechazar enlaces vencidos o usados. *(RF-ACC-11 · HU-19)*
- **FR-012**: El sistema DEBE permitir a un visitante registrarse como Cliente con nombre, documento, correo, celular y contraseña. *(RF-ACC-12 · HU-20)*
- **FR-013**: El sistema DEBE crear la ficha de cliente del CRM al registrarse. *(RF-ACC-13 · HU-20)*
- **FR-014**: El sistema DEBE exigir la autorización de tratamiento de datos para crear la cuenta. *(RF-ACC-14 · HU-20)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/auth/login` | Iniciar sesión | HU-16 |
| POST | `/api/v1/auth/logout` | Cerrar sesión | HU-17 |
| POST | `/api/v1/auth/recuperar` | Solicitar la recuperación de contraseña | HU-18 |
| POST | `/api/v1/auth/restablecer` | Restablecer la contraseña | HU-19 |
| POST | `/api/v1/auth/registro` | Registrarme como cliente | HU-20 |

## Criterios de éxito

- **SC-001**: El 95 % de los inicios de sesión responde en menos de 2 segundos.
- **SC-002**: Un usuario recupera su contraseña sin ayuda en menos de 5 minutos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `f1257f4` | feat(003): gestion de acceso - JWT login/logout, lockout, password recovery, client registration |
| `d4c01f3` | feat(003-gestion-acceso): gestion de acceso |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Inicio y cierre de sesión, registro de clientes, recuperación y restablecimiento de contraseña, protección de las áreas privadas por rol y manejo de la sesión vencida.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Login/login.html` | Público | `pages/login.page.js` | Formulario correo + contraseña; lee `?siguiente=` y `?motivo=` |
| `HTML/Login/registro.html` | Público | `pages/registro.page.js` + `pages/acceso-comun.js` | Alta de cliente |
| `HTML/Login/recuperar.html` | Público | `pages/recuperar.page.js` + `pages/acceso-comun.js` | Solicitud del enlace de recuperación |
| `HTML/Login/restablecer.html` | Público | `pages/restablecer.page.js` + `pages/acceso-comun.js` | Token + nueva contraseña |
| Todas las áreas privadas | Administrador / Agente / Cliente | `pages/guard-*.page.js` + `core/shell.js` | Guardas por rol y botón «Cerrar sesión» |
| `HTML/Management_Dashboard/auditoria.html` | Administrador | `pages/mgmt-auditoria.page.js` | Tablas CRUD de `tokensRecuperacion` y `tokensRevocados` |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-16 Iniciar sesión | Login › Iniciar sesión; redirección al panel del rol con `dashboardFor(rol)` | `auth.login` |
| HU-17 Cerrar sesión | Menú de cuenta de cada área privada | `auth.logout` |
| HU-18 Solicitar recuperación | Login › Recuperar | `auth.recuperar` |
| HU-19 Restablecer contraseña | Login › Restablecer (token + nueva contraseña) | `auth.restablecer` |
| HU-20 Registrarme como cliente | Login › Registro | `auth.registro` |
| Apoyo: control de acceso por rol | `guard-management` (Administrador), `guard-worker` (Agente de viajes), `guard-personal` (Cliente) | `requireRole` en `core/session.js` |
| Apoyo: auditoría de tokens | Gestión › Auditoría | `tokensRecuperacion.*`, `tokensRevocados.*` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (15 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `auth.login` | POST | `/api/v1/auth/login` | PUBLIC | `auth.fetch.js#login` | `Login/login.html` |
| `auth.logout` | POST | `/api/v1/auth/logout` | AUTH | `auth.fetch.js#logout` | todas las áreas privadas (menú de cuenta) |
| `auth.recuperar` | POST | `/api/v1/auth/recuperar` | PUBLIC | `auth.fetch.js#recuperar` | `Login/recuperar.html` |
| `auth.restablecer` | POST | `/api/v1/auth/restablecer` | PUBLIC | `auth.fetch.js#restablecer` | `Login/restablecer.html` |
| `auth.registro` | POST | `/api/v1/auth/registro` | PUBLIC | `auth.fetch.js#registro` | `Login/registro.html` |
| `tokensRecuperacion.crear` | POST | `/api/v1/tokens-recuperacion` | PUBLIC* | `tokensRecuperacion.fetch.js#crear` | `Management_Dashboard/auditoria.html` |
| `tokensRecuperacion.listar` | GET | `/api/v1/tokens-recuperacion` | PUBLIC* | `tokensRecuperacion.fetch.js#listar` | `Management_Dashboard/auditoria.html` |
| `tokensRecuperacion.obtener` | GET | `/api/v1/tokens-recuperacion/:id` | PUBLIC* | `tokensRecuperacion.fetch.js#obtener` | `Management_Dashboard/auditoria.html` |
| `tokensRecuperacion.actualizar` | PUT | `/api/v1/tokens-recuperacion/:id` | PUBLIC* | `tokensRecuperacion.fetch.js#actualizar` | `Management_Dashboard/auditoria.html` |
| `tokensRecuperacion.eliminar` | DELETE | `/api/v1/tokens-recuperacion/:id` | PUBLIC* | `tokensRecuperacion.fetch.js#eliminar` | `Management_Dashboard/auditoria.html` |
| `tokensRevocados.crear` | POST | `/api/v1/tokens-revocados` | PUBLIC* | `tokensRevocados.fetch.js#crear` | `Management_Dashboard/auditoria.html` |
| `tokensRevocados.listar` | GET | `/api/v1/tokens-revocados` | PUBLIC* | `tokensRevocados.fetch.js#listar` | `Management_Dashboard/auditoria.html` |
| `tokensRevocados.obtener` | GET | `/api/v1/tokens-revocados/:id` | PUBLIC* | `tokensRevocados.fetch.js#obtener` | `Management_Dashboard/auditoria.html` |
| `tokensRevocados.actualizar` | PUT | `/api/v1/tokens-revocados/:id` | PUBLIC* | `tokensRevocados.fetch.js#actualizar` | `Management_Dashboard/auditoria.html` |
| `tokensRevocados.eliminar` | DELETE | `/api/v1/tokens-revocados/:id` | PUBLIC* | `tokensRevocados.fetch.js#eliminar` | `Management_Dashboard/auditoria.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`auth.fetch.js`, `tokensRecuperacion.fetch.js`, `tokensRevocados.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Login/login.html`, `HTML/Login/registro.html`, `HTML/Login/recuperar.html`, `HTML/Login/restablecer.html`, `HTML/Management_Dashboard/auditoria.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- El token se guarda en `core/session-store.js`; `core/http.js` añade `Authorization: Bearer` a cada petición.
- Ante un 401, `http.js` borra la sesión y redirige a `login.html?motivo=sesion-expirada`. Un rol sin acceso vuelve con `?motivo=sin-permiso`.
- `?siguiente=` solo se respeta para clientes y solo hacia `/HTML/Personal_Dashboard/` (evita redirecciones abiertas).
- Las rutas por rol están en `ROLE_ROUTES` (`core/config.js`).

## B.7 Limitaciones y pendientes

- `/auth/recuperar` no envía correo: el backend imprime el token en su consola. El flujo de restablecer se prueba copiando ese token.
- Los routers genéricos de tokens responden sin token (G4).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 15 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
