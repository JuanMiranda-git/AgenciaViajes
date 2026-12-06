# Tareas — Ventas y pagos

Checklist derivado de `SRS/specs/011-ventas-pagos/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/011-ventas-pagos/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Venta**.
- [ ] Definir/validar el modelo y restricciones de **Pago**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE registrar ventas sobre reservas confirmadas con monto igual al valor de la reserva y fecha de venta automática. *(RF-VEN-...
- [ ] Implementar/validar FR-002: El sistema DEBE impedir ventas de reservas no confirmadas y más de una venta activa por reserva. *(RF-VEN-02 · HU-59)*
- [ ] Implementar/validar FR-003: El sistema DEBE generar un comprobante de pago descargable en PDF. *(RF-VEN-03 · HU-59)*
- [ ] Implementar/validar FR-004: El sistema DEBE registrar pagos y abonos de una venta con método (tarjeta, transferencia o efectivo), valor, referencia y resultado. *(RF...
- [ ] Implementar/validar FR-005: El sistema DEBE mantener la venta pendiente y mostrar el motivo cuando un pago sea rechazado, permitiendo reintentar con otro método sin ...
- [ ] Implementar/validar FR-006: El sistema DEBE impedir pagos que superen el saldo y marcar la venta como pagada cuando el saldo llegue a cero. *(RF-VEN-06 · HU-60)*
- [ ] Implementar/validar FR-007: El sistema DEBE listar las ventas con fecha, reserva, cliente, monto, saldo, métodos de pago y estado, filtrables por rango de fechas, es...
- [ ] Implementar/validar FR-008: El sistema DEBE mostrar los totales vendido y recaudado del filtro y exportarlo a CSV. *(RF-VEN-08 · HU-61)*
- [ ] Implementar/validar FR-009: El sistema DEBE permitir anular ventas con motivo obligatorio, registrando usuario y fecha. *(RF-VEN-09 · HU-62)*
- [ ] Implementar/validar FR-010: El sistema DEBE registrar el reembolso pendiente cuando la venta anulada tenga pagos aprobados. *(RF-VEN-10 · HU-62)*

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/011-ventas-pagos/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/011-ventas-pagos/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/011-ventas-pagos/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 11 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `pagos.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `ventas.fetch.js`: `crear`, `listar`, `obtener`, `registrarPago`, `anular`, `descargarComprobante`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/ventas-pagos.html` (Administrador): Lista, modal de creación, Registrar pago, Anular, Comprobante PDF y tabla CRUD de pagos.
- [x] `HTML/Worker_Dashboard/ventas.html` (Agente de viajes): Lista, detalle y comprobante en solo lectura.

## B4. Historias de usuario en la interfaz

- [x] HU-59 Registrar venta: Modal de Gestión › Ventas y pagos.
- [x] HU-60 Registrar pago: Formulario «Registrar pago» y tabla de pagos.
- [x] HU-61 Consultar ventas y comprobante: Lista, detalle y PDF; Agente › Ventas.
- [x] HU-62 Anular venta: Formulario «Anular» con `motivo_anulacion` y `_confirmar`.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] Los importes se muestran en COP con `core/format.js`.
- [x] Anular exige motivo y la casilla `_confirmar`.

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
