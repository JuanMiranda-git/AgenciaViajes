# Tareas — Proveedores

Checklist derivado de `SRS/specs/006-proveedores/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/006-proveedores/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Proveedor**.
- [ ] Definir/validar el modelo y restricciones de **ServicioProveedor**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir registrar proveedores con nombre, NIT, tipo, RNT opcional, contacto, teléfono, correo, dirección y ciudad. *(RF-...
- [ ] Implementar/validar FR-002: El sistema DEBE validar los campos obligatorios y la unicidad del NIT. *(RF-PRO-02 · HU-36)*
- [ ] Implementar/validar FR-003: El sistema DEBE confirmar el registro con un mensaje. *(RF-PRO-03 · HU-36)*
- [ ] Implementar/validar FR-004: El sistema DEBE listar los proveedores con nombre, tipo, contacto, estado y estado del contrato, con búsqueda por nombre o NIT y filtros ...
- [ ] Implementar/validar FR-005: El sistema DEBE informar cuando no haya proveedores disponibles con los filtros aplicados. *(RF-PRO-05 · HU-37)*
- [ ] Implementar/validar FR-006: El sistema DEBE mostrar el detalle del proveedor con sus servicios, contratos y transportes. *(RF-PRO-06 · HU-37)*
- [ ] Implementar/validar FR-007: El sistema DEBE permitir editar los datos de un proveedor con las validaciones del registro. *(RF-PRO-07 · HU-38)*
- [ ] Implementar/validar FR-008: El sistema DEBE confirmar la actualización con un mensaje. *(RF-PRO-08 · HU-38)*
- [ ] Implementar/validar FR-009: El sistema DEBE permitir cambiar el estado de un proveedor con confirmación. *(RF-PRO-09 · HU-39)*
- [ ] Implementar/validar FR-010: El sistema DEBE impedir inactivar proveedores con servicios en paquetes publicados o transportes programados futuros. *(RF-PRO-10 · HU-39)*
- [ ] Implementar/validar FR-011: El sistema DEBE permitir registrar, editar e inactivar servicios de un proveedor con nombre, tipo, tarifa y unidad. *(RF-PRO-11 · HU-40)*
- [ ] Implementar/validar FR-012: El sistema DEBE ofrecer para los paquetes solo servicios activos de proveedores activos. *(RF-PRO-12 · HU-40)*

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/006-proveedores/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/006-proveedores/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/006-proveedores/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 9 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `proveedores.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `cambiarEstado`, `listarServicios`, `crearServicio`.
- [x] `serviciosProveedor.fetch.js`: `actualizar`, `cambiarEstado`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/proveedores.html` (Administrador): Lista con filtros, modal de creación, Actualizar, Cambiar estado y sección «Servicios del proveedor» (listar, crear, actualizar, cambiar estado).
- [x] `HTML/Main/proveedores.html` (Público): Página informativa estática (sin llamadas a la API).

## B4. Historias de usuario en la interfaz

- [x] HU-36 Registrar un proveedor: Modal de creación en Gestión › Proveedores.
- [x] HU-37 Consultar proveedores: Lista con filtros, «Consultar por ID».
- [x] HU-38 Actualizar un proveedor: Formulario «Actualizar».
- [x] HU-39 Cambiar el estado: Formulario «Cambiar estado».
- [x] HU-40 Servicios del proveedor: Sección «Servicios del proveedor».

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] Los servicios se listan con el `id` del proveedor como parámetro (`data-params`).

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
