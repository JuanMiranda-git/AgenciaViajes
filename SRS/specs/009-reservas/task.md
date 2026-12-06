# Tareas — Reservas

Checklist derivado de `SRS/specs/009-reservas/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/009-reservas/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Reserva**.
- [ ] Definir/validar el modelo y restricciones de **Pasajero**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir al Cliente reservar un paquete publicado en un formulario de pasos (paquete, transporte, pasajeros, resumen) con...
- [ ] Implementar/validar FR-002: El sistema DEBE autocompletar los datos del cliente como pasajero principal, permitiendo editarlos. *(RF-RES-02 · HU-50)*
- [ ] Implementar/validar FR-003: El sistema DEBE validar datos completos de todos los pasajeros y la compatibilidad de fechas del transporte con el paquete. *(RF-RES-03 ·...
- [ ] Implementar/validar FR-004: El sistema DEBE calcular el valor total en el servidor y descontar cupos del paquete y del transporte en la misma transacción, rechazando...
- [ ] Implementar/validar FR-005: El sistema DEBE mostrar un resumen con pasajeros, servicios, valor y políticas antes de confirmar, y emitir el comprobante de la reserva....
- [ ] Implementar/validar FR-006: El sistema DEBE mostrar un panel de reservas con filtros por fechas de viaje, estado, destino, proveedor y cliente. *(RF-RES-06 · HU-51)*
- [ ] Implementar/validar FR-007: El sistema DEBE señalar visualmente las reservas con documentación incompleta, pago pendiente y cambios recientes. *(RF-RES-07 · HU-51)*
- [ ] Implementar/validar FR-008: El sistema DEBE ofrecer desde cada reserva el contacto con el cliente por WhatsApp o correo con datos precargados y el reenvío del vouche...
- [ ] Implementar/validar FR-009: El sistema DEBE permitir confirmar reservas pendientes y notificar al cliente con el voucher. *(RF-RES-09 · HU-52)*
- [ ] Implementar/validar FR-010: El sistema DEBE permitir editar fechas, pasajeros y servicios adicionales y reasignar proveedor de una reserva, revalidando cupos y recal...
- [ ] Implementar/validar FR-011: El sistema DEBE impedir cambios que generen sobreventa o fechas incoherentes. *(RF-RES-11 · HU-52)*
- [ ] Implementar/validar FR-012: El sistema DEBE permitir cancelar reservas con motivo, liberar los cupos y notificar al cliente opcionalmente. *(RF-RES-12 · HU-52)*
- [ ] Implementar/validar los requerimientos funcionales restantes (5 adicionales) según la spec.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/009-reservas/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/009-reservas/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/009-reservas/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 13 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `pasajeros.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `reservas.fetch.js`: `crear`, `listar`, `obtener`, `confirmar`, `actualizar`, `cancelar`, `descargarInforme`, `enviarVoucher`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Personal_Dashboard/reservar.html` (Cliente): Paso 1 «El paquete», paso 2 «El clima en esas fechas», paso 3 «Los pasajeros» (agregar/quitar, `documentacion_completa`).
- [x] `HTML/Personal_Dashboard/reservas.html` (Cliente): Mis reservas, informe PDF y cancelación con motivo.
- [x] `HTML/Personal_Dashboard/index.html` (Cliente): Resumen de próximas reservas.
- [x] `HTML/Management_Dashboard/reservas.html` (Administrador): Lista, modal de creación, Confirmar, Actualizar, Cancelar, Informe PDF, Enviar voucher y tabla de pasajeros.
- [x] `HTML/Management_Dashboard/index.html` (Administrador): Reservas recientes.
- [x] `HTML/Worker_Dashboard/reservas.html` (Agente de viajes): Lista, detalle e informe en solo lectura.
- [x] `HTML/Main/paquete-detalle.html` (Público): Disponibilidad y botón «Reservar».

## B4. Historias de usuario en la interfaz

- [x] HU-50 Crear reserva: Personal › Reservar (3 pasos); modal de Gestión › Reservas; tabla de pasajeros.
- [x] HU-51 Listar y consultar reservas: Gestión › Reservas, Resumen y Agente › Reservas.
- [x] HU-52 Confirmar, editar, cancelar, voucher, informe: Gestión › Reservas.
- [x] HU-53 Mis reservas: Personal › Reservas (con PDF).
- [x] HU-54 Cancelar mi reserva: Personal › Reservas, motivo + confirmación.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] El paso de clima nunca bloquea la reserva: si falla, el cliente puede seguir.
- [x] El cliente solo puede cancelar reservas que aparecen en su propia lista; la cancelación pide motivo y `_confirmar`.
- [x] Los PDF llegan como `blob` desde `http.js` y se descargan con un enlace temporal.

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [ ] Verificación en vivo con una cuenta de Administrador.
- [ ] Verificación en vivo con una cuenta de Agente de viajes.
- [x] Recorrido en vivo de las páginas públicas y del área del cliente.
- [ ] Pendiente: ejercitar en vivo el envío final de una reserva desde Personal › Reservar.

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
