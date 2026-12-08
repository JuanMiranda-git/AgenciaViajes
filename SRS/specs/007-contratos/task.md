# Tareas — Contratos con proveedores

Checklist derivado de `SRS/specs/007-contratos/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [x] Revisar la especificación `SRS/specs/007-contratos/spec.md` y sus criterios de aceptación.
- [x] Confirmar dependencias con otros módulos y el orden de implementación.
- [x] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [x] Definir/validar el modelo y restricciones de **Contrato**.
- [x] Definir/validar el modelo y restricciones de **Otrosi**.
- [x] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [x] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [x] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [x] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [x] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [x] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [x] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [x] Implementar/validar FR-001: El sistema DEBE permitir registrar contratos con proveedor, fecha de inicio, fecha de fin, condiciones, valor pactado opcional y document...
- [x] Implementar/validar FR-002: El sistema DEBE validar campos obligatorios y que la fecha de fin sea posterior a la de inicio. *(RF-CON-02 · HU-41)*
- [x] Implementar/validar FR-003: El sistema DEBE impedir contratos superpuestos en el tiempo para el mismo proveedor. *(RF-CON-03 · HU-41)*
- [x] Implementar/validar FR-004: El sistema DEBE listar los contratos con proveedor, fechas y estado calculado, con filtros por proveedor, rango de fechas y estado. *(RF-...
- [x] Implementar/validar FR-005: El sistema DEBE informar cuando no haya contratos que cumplan el filtro. *(RF-CON-05 · HU-42)*
- [x] Implementar/validar FR-006: El sistema DEBE permitir editar las condiciones de un contrato y registrar otrosíes numerados con fecha, descripción, nueva fecha de fin ...
- [x] Implementar/validar FR-007: El sistema DEBE recalcular la vigencia del contrato con el último otrosí. *(RF-CON-07 · HU-43)*
- [x] Implementar/validar FR-008: El sistema DEBE impedir otrosíes sobre contratos finalizados. *(RF-CON-08 · HU-43)*
- [x] Implementar/validar FR-009: El sistema DEBE alertar diariamente los contratos que vencen en los próximos 30 días y los vencidos con servicios en uso. *(RF-CON-09 · H...

## 5. Pruebas

- [x] Probar endpoints con casos felices (Postman/curl).
- [x] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [x] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [x] Registrar resultados en `Pruebas/specs/007-contratos/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [x] Actualizar documentación de endpoints/README si aplica.
- [x] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [x] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/007-contratos/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/007-contratos/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 16 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `alertasContrato.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `contratos.fetch.js`: `crear`, `listar`, `porVencer`, `obtener`, `actualizar`, `registrarOtrosi`.
- [x] `otrosies.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/contratos.html` (Administrador): Lista con filtros, modal de creación, Actualizar, «Por vencer», «Registrar otrosí», tablas CRUD de `otrosies` y `alertasContrato`.
- [x] `HTML/Management_Dashboard/index.html` (Administrador): Bloque «Contratos por vencer».

## B4. Historias de usuario en la interfaz

- [x] HU-41 / HU-42 Registrar, editar y consultar contratos: Gestión › Contratos.
- [x] HU-43 Otrosí: Formulario «Registrar otrosí» y tabla de otrosíes.
- [x] HU-44 Contratos por vencer y alertas: Lista «Por vencer», tabla de alertas y Resumen.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] Eliminar un otrosí o una alerta exige `_confirmar`.
- [x] Las fechas se muestran en formato local (es-CO).

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [x] Verificación en vivo con una cuenta de Administrador.

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
