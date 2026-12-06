# Tareas — Gestión de acceso

Checklist derivado de `SRS/specs/003-gestion-acceso/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/003-gestion-acceso/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **TokenRecuperacion**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE autenticar a los usuarios con correo y contraseña y entregar un token JWT con su rol y permisos. *(RF-ACC-01 · HU-16)*
- [ ] Implementar/validar FR-002: El sistema DEBE rechazar con un mensaje genérico el ingreso de usuarios no registrados o con contraseña incorrecta. *(RF-ACC-02 · HU-16)*
- [ ] Implementar/validar FR-003: El sistema DEBE bloquear temporalmente un correo tras 5 intentos fallidos en 15 minutos y rechazar cuentas inactivas o bloqueadas. *(RF-A...
- [ ] Implementar/validar FR-004: El sistema DEBE dirigir a cada usuario a la página inicial de su rol. *(RF-ACC-04 · HU-16)*
- [ ] Implementar/validar FR-005: El sistema DEBE invalidar el token del usuario al cerrar sesión y redirigirlo a la pantalla de inicio de sesión. *(RF-ACC-05 · HU-17)*
- [ ] Implementar/validar FR-006: El sistema DEBE generar y enviar al correo registrado un enlace de recuperación con código de un solo uso y vigencia de 30 minutos. *(RF-...
- [ ] Implementar/validar FR-007: El sistema DEBE responder con el mismo mensaje exista o no el correo. *(RF-ACC-07 · HU-18)*
- [ ] Implementar/validar FR-008: El sistema DEBE invalidar los enlaces anteriores al generar uno nuevo. *(RF-ACC-08 · HU-18)*
- [ ] Implementar/validar FR-009: El sistema DEBE permitir definir una nueva contraseña con un enlace vigente, exigiendo que la confirmación coincida. *(RF-ACC-09 · HU-19)*
- [ ] Implementar/validar FR-010: El sistema DEBE aplicar la política de complejidad de contraseña (8–50 caracteres, mayúscula, minúscula, número y carácter especial). *(R...
- [ ] Implementar/validar FR-011: El sistema DEBE rechazar enlaces vencidos o usados. *(RF-ACC-11 · HU-19)*
- [ ] Implementar/validar FR-012: El sistema DEBE permitir a un visitante registrarse como Cliente con nombre, documento, correo, celular y contraseña. *(RF-ACC-12 · HU-20)*
- [ ] Implementar/validar los requerimientos funcionales restantes (2 adicionales) según la spec.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/003-gestion-acceso/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/003-gestion-acceso/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/003-gestion-acceso/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 15 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `auth.fetch.js`: `login`, `logout`, `recuperar`, `restablecer`, `registro`.
- [x] `tokensRecuperacion.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `tokensRevocados.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Login/login.html` (Público): Formulario correo + contraseña; lee `?siguiente=` y `?motivo=`.
- [x] `HTML/Login/registro.html` (Público): Alta de cliente.
- [x] `HTML/Login/recuperar.html` (Público): Solicitud del enlace de recuperación.
- [x] `HTML/Login/restablecer.html` (Público): Token + nueva contraseña.
- [x] Todas las áreas privadas (Administrador / Agente / Cliente): Guardas por rol y botón «Cerrar sesión».
- [x] `HTML/Management_Dashboard/auditoria.html` (Administrador): Tablas CRUD de `tokensRecuperacion` y `tokensRevocados`.

## B4. Historias de usuario en la interfaz

- [x] HU-16 Iniciar sesión: Login › Iniciar sesión; redirección al panel del rol con `dashboardFor(rol)`.
- [x] HU-17 Cerrar sesión: Menú de cuenta de cada área privada.
- [x] HU-18 Solicitar recuperación: Login › Recuperar.
- [x] HU-19 Restablecer contraseña: Login › Restablecer (token + nueva contraseña).
- [x] HU-20 Registrarme como cliente: Login › Registro.
- [x] Apoyo: control de acceso por rol: `guard-management` (Administrador), `guard-worker` (Agente de viajes), `guard-personal` (Cliente).
- [x] Apoyo: auditoría de tokens: Gestión › Auditoría.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] El token se guarda en `core/session-store.js`; `core/http.js` añade `Authorization: Bearer` a cada petición.
- [x] Ante un 401, `http.js` borra la sesión y redirige a `login.html?motivo=sesion-expirada`. Un rol sin acceso vuelve con `?motivo=sin-permiso`.
- [x] `?siguiente=` solo se respeta para clientes y solo hacia `/HTML/Personal_Dashboard/` (evita redirecciones abiertas).
- [x] Las rutas por rol están en `ROLE_ROUTES` (`core/config.js`).

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [ ] Verificación en vivo con una cuenta de Administrador.
- [x] Recorrido en vivo de las páginas públicas y del área del cliente.

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
