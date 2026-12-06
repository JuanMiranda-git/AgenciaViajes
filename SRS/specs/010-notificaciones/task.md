# Tareas — Confirmaciones y notificaciones automáticas

Checklist derivado de `SRS/specs/010-notificaciones/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/010-notificaciones/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **PlantillaNotificacion**.
- [ ] Definir/validar el modelo y restricciones de **EnvioNotificacion**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir activar y desactivar las notificaciones automáticas de forma global y por tipo (confirmación, recordatorio, camb...
- [ ] Implementar/validar FR-002: El sistema DEBE permitir editar el asunto y el cuerpo de cada plantilla con variables permitidas y validar las variables al guardar. *(RF...
- [ ] Implementar/validar FR-003: El sistema DEBE enviar automáticamente al cliente, al confirmarse una reserva, un correo con el resumen, el voucher en PDF y los próximos...
- [ ] Implementar/validar FR-004: El sistema DEBE reintentar hasta 3 veces los envíos fallidos y registrar el resultado. *(RF-NOT-04 · HU-56)*
- [ ] Implementar/validar FR-005: El sistema DEBE enviar un recordatorio 48 horas antes de la salida con itinerario, documentación requerida y contacto de emergencia. *(RF...
- [ ] Implementar/validar FR-006: El sistema DEBE enviar un aviso inmediato al cliente cuando su reserva se modifique o cancele. *(RF-NOT-06 · HU-57)*
- [ ] Implementar/validar FR-007: El sistema DEBE registrar cada envío con fecha, tipo, destinatario, reserva, estado y error, y mostrarlo con filtros. *(RF-NOT-07 · HU-58)*
- [ ] Implementar/validar FR-008: El sistema DEBE permitir reenviar las notificaciones fallidas. *(RF-NOT-08 · HU-58)*

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/010-notificaciones/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/010-notificaciones/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/010-notificaciones/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 21 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `configuracionNotif.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `enviosNotificacion.fetch.js`: `listar`, `reenviar`.
- [x] `informesEnvio.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `notificaciones.fetch.js`: `obtenerConfiguracion`, `actualizarConfiguracion`, `listarPlantillas`, `actualizarPlantilla`.
- [x] `plantillas.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/notificaciones.html` (Administrador): Configuración, plantillas por tipo, registro de envíos con «Reenviar» y tablas CRUD de plantillas, configuración e informes de envío.
- [x] `HTML/Management_Dashboard/reservas.html` (Administrador): «Enviar voucher» (dispara una notificación).
- [x] `HTML/Worker_Dashboard/notificaciones.html` (Agente de viajes): Configuración, plantillas y envíos en solo lectura.

## B4. Historias de usuario en la interfaz

- [x] HU-55 Configurar notificaciones y plantillas: Gestión › Notificaciones.
- [x] HU-56 Notificación automática de reserva: Automática en el backend; la interfaz muestra el envío del voucher y el registro.
- [x] HU-57 Recordatorios automáticos: Solo backend; sin pantalla propia.
- [x] HU-58 Registro y reenvío: Registro de envíos con «Reenviar».

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] «Reenviar» solo pide el id del envío; la respuesta del backend se muestra en la región `data-result`.

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [ ] Verificación en vivo con una cuenta de Administrador.
- [ ] Verificación en vivo con una cuenta de Agente de viajes.

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
