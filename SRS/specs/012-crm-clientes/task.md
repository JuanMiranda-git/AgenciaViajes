# Tareas — Relación con clientes (CRM)

Checklist derivado de `SRS/specs/012-crm-clientes/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [x] Revisar la especificación `SRS/specs/012-crm-clientes/spec.md` y sus criterios de aceptación.
- [x] Confirmar dependencias con otros módulos y el orden de implementación.
- [x] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [x] Definir/validar el modelo y restricciones de **Cliente**.
- [x] Definir/validar el modelo y restricciones de **Interaccion**.
- [x] Definir/validar el modelo y restricciones de **CategoriaInteres**.
- [x] Definir/validar el modelo y restricciones de **ClienteCategoria**.
- [x] Definir/validar el modelo y restricciones de **PQR**.
- [x] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [x] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [x] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [x] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [x] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [x] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [x] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [x] Implementar/validar FR-001: El sistema DEBE registrar interacciones con cliente, tipo, descripción y resultado, asignando automáticamente fecha, hora y usuario. *(RF...
- [x] Implementar/validar FR-002: El sistema DEBE permitir crear categorías de interés y asignar una o más a cada cliente. *(RF-CRM-02 · HU-64)*
- [x] Implementar/validar FR-003: El sistema DEBE filtrar clientes por categoría y exportar el listado para campañas. *(RF-CRM-03 · HU-64)*
- [x] Implementar/validar FR-004: El sistema DEBE mostrar en una vista el historial del cliente con reservas, ventas, interacciones, PQR y encuestas ordenados por fecha. *...
- [x] Implementar/validar FR-005: El sistema DEBE permitir registrar fichas de cliente con documento, nombre, correo, celular, fecha de nacimiento, ciudad, preferencias y ...
- [x] Implementar/validar FR-006: El sistema DEBE impedir fichas duplicadas por documento y vincular la ficha a la cuenta cuando el cliente se registre. *(RF-CRM-06 · HU-66)*
- [x] Implementar/validar FR-007: El sistema DEBE permitir al Cliente actualizar sus datos de contacto y preferencias. *(RF-CRM-07 · HU-66)*
- [x] Implementar/validar FR-008: El sistema DEBE listar y buscar clientes por documento, nombre o correo. *(RF-CRM-08 · HU-66)*
- [x] Implementar/validar FR-009: El sistema DEBE permitir al Cliente radicar PQR con tipo, descripción y reserva opcional, asignando un número de radicado. *(RF-CRM-09 · ...
- [x] Implementar/validar FR-010: El sistema DEBE enviar al cliente el radicado por correo y mostrarle el estado y la respuesta de sus PQR. *(RF-CRM-10 · HU-67)*
- [x] Implementar/validar FR-011: El sistema DEBE mostrar la bandeja de PQR con días transcurridos y resaltar las que superen 10 días. *(RF-CRM-11 · HU-68)*
- [x] Implementar/validar FR-012: El sistema DEBE permitir responder una PQR, notificando la respuesta al cliente, y cerrarla. *(RF-CRM-12 · HU-68)*

## 5. Pruebas

- [x] Probar endpoints con casos felices (Postman/curl).
- [x] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [x] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [x] Registrar resultados en `Pruebas/specs/012-crm-clientes/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [x] Actualizar documentación de endpoints/README si aplica.
- [x] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [x] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/012-crm-clientes/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/012-crm-clientes/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 26 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `categoriasInteres.fetch.js`: `listar`, `crear`.
- [x] `clienteCategorias.fetch.js`: `crear`, `listar`, `obtener`, `eliminar`.
- [x] `clientes.fetch.js`: `obtenerPropio`, `actualizarPropio`, `obtenerPropiasReservas`, `obtenerPropiosPqr`, `crear`, `listar`, `obtener`, `actualizar`, `historial`, `registrarInteraccion`, `setCategorias`.
- [x] `interacciones.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `pqr.fetch.js`: `crear`, `listar`, `responder`, `cerrar`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/clientes.html` (Administrador): Lista, modal de creación, Actualizar, Historial, Registrar interacción, Asignar categorías, tablas de interacciones y cliente-categorías, categorías de interés.
- [x] `HTML/Management_Dashboard/pqr.html` (Administrador): Lista de PQR, Responder y Cerrar.
- [x] `HTML/Management_Dashboard/index.html` (Administrador): PQR abiertas en el resumen.
- [x] `HTML/Personal_Dashboard/perfil.html` (Cliente): Ver y editar el perfil propio.
- [x] `HTML/Personal_Dashboard/pqr.html` (Cliente): Mis PQR y radicar una nueva.
- [x] `HTML/Personal_Dashboard/index.html` (Cliente): Resumen de reservas y PQR propias.
- [x] `HTML/Main/pqr.html` (Público / Cliente): Formulario de PQR; sin sesión muestra «Inicia sesión para radicar».
- [x] `HTML/Worker_Dashboard/clientes.html` (Agente de viajes): Lista de clientes en solo lectura.

## B4. Historias de usuario en la interfaz

- [x] HU-63 Registrar interacciones: Gestión › Clientes.
- [x] HU-64 Categorías de interés: Gestión › Clientes.
- [x] HU-65 Historial del cliente: Gestión › Clientes, «Historial».
- [x] HU-66 Ficha del cliente: Gestión › Clientes y Personal › Perfil.
- [x] HU-67 Radicar PQR: Personal › PQR y Main › PQR.
- [x] HU-68 Gestionar PQR: Gestión › PQR y Resumen.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] El área del cliente solo usa rutas `/clientes/me/*`; nunca pide un id de cliente.
- [x] El formulario público de PQR exige sesión de cliente; sin ella muestra el enlace a iniciar sesión.

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [x] Verificación en vivo con una cuenta de Administrador.
- [x] Verificación en vivo con una cuenta de Agente de viajes.
- [x] Recorrido en vivo de las páginas públicas y del área del cliente.

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
