# Tareas — Paquetes turísticos

Checklist derivado de `SRS/specs/004-paquetes-turisticos/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [x] Revisar la especificación `SRS/specs/004-paquetes-turisticos/spec.md` y sus criterios de aceptación.
- [x] Confirmar dependencias con otros módulos y el orden de implementación.
- [x] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [x] Definir/validar el modelo y restricciones de **PaqueteTuristico**.
- [x] Definir/validar el modelo y restricciones de **ServicioPaquete**.
- [x] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [x] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [x] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [x] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [x] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [x] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [x] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [x] Implementar/validar FR-001: El sistema DEBE permitir crear paquetes con nombre (≤100, sin HTML), descripción (≤500), destino principal, tipo de destino, servicios in...
- [x] Implementar/validar FR-002: El sistema DEBE validar que el precio sea positivo con dos decimales, que la fecha fin sea igual o posterior a la de inicio y que la capa...
- [x] Implementar/validar FR-003: El sistema DEBE crear el paquete en estado borrador y rechazar nombres duplicados. *(RF-PAQ-03 · HU-21)*
- [x] Implementar/validar FR-004: El sistema DEBE listar los paquetes con nombre, descripción breve, precio, estado, cupos disponibles y fecha de modificación, paginados d...
- [x] Implementar/validar FR-005: El sistema DEBE ofrecer en cada paquete las acciones ver detalle, editar y cambiar estado. *(RF-PAQ-05 · HU-22)*
- [x] Implementar/validar FR-006: El sistema DEBE buscar paquetes por palabras clave en nombre, destino y descripción, sin distinguir mayúsculas ni tildes. *(RF-PAQ-06 · H...
- [x] Implementar/validar FR-007: El sistema DEBE mostrar un mensaje claro cuando la búsqueda no tenga resultados. *(RF-PAQ-07 · HU-23)*
- [x] Implementar/validar FR-008: El sistema DEBE permitir editar todos los datos de un paquete con el formulario precargado y las mismas validaciones de la creación. *(RF...
- [x] Implementar/validar FR-009: El sistema DEBE impedir reducir la capacidad por debajo de los cupos reservados. *(RF-PAQ-09 · HU-24)*
- [x] Implementar/validar FR-010: El sistema DEBE permitir cancelar la edición sin guardar cambios. *(RF-PAQ-10 · HU-24)*
- [x] Implementar/validar FR-011: El sistema DEBE aplicar el nuevo precio solo a las reservas creadas después del cambio. *(RF-PAQ-11 · HU-24)*
- [x] Implementar/validar FR-012: El sistema DEBE mostrar el detalle del paquete con precio desglosado, servicios incluidos y su proveedor, fechas, capacidad, cupos dispon...
- [x] Implementar/validar los requerimientos funcionales restantes (11 adicionales) según la spec.

## 5. Pruebas

- [x] Probar endpoints con casos felices (Postman/curl).
- [x] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [x] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [x] Registrar resultados en `Pruebas/specs/004-paquetes-turisticos/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [x] Actualizar documentación de endpoints/README si aplica.
- [x] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [x] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/004-paquetes-turisticos/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/004-paquetes-turisticos/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 15 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `catalogo.fetch.js`: `listarPaquetes`, `obtenerPaquete`, `obtenerDisponibilidad`.
- [x] `paquetes.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `cambiarEstado`, `asociarServicio`, `eliminarServicio`.
- [x] `serviciosPaquete.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/paquetes.html` (Administrador): Pestañas `tab-paquetes` y `tab-serviciosPaquete`; lista con filtros; modal de creación; Actualizar, Cambiar estado, Asociar y Eliminar servicio.
- [x] `index.html` (Público): Índice de paquetes destacados.
- [x] `HTML/Main/catalogo.html` (Público): Barra de filtros `destino`, `tipo`, `desde`, `hasta`, `precioMax` sincronizada con la URL; resultados paginados.
- [x] `HTML/Main/paquetes.html` (Público): Listado de paquetes.
- [x] `HTML/Main/paquete-detalle.html` (Público): Ficha del paquete, servicios, itinerario, disponibilidad y clima.
- [x] `HTML/Worker_Dashboard/agenda.html` (Agente de viajes): Paquetes en solo lectura.

## B4. Historias de usuario en la interfaz

- [x] HU-21 Crear un paquete: Modal de creación en Gestión › Paquetes.
- [x] HU-22 Listar paquetes: Lista paginada de Gestión › Paquetes; agenda del agente.
- [x] HU-23 Buscar paquetes: Filtros de la lista de Gestión › Paquetes.
- [x] HU-24 Editar un paquete: Formulario «Actualizar».
- [x] HU-25 Ver el detalle: «Consultar por ID» y acción de fila.
- [x] HU-26 Cambiar el estado: Formulario «Cambiar estado».
- [x] HU-27 Asociar servicios: «Asociar servicio», «Eliminar servicio» y pestaña Servicios.
- [x] HU-28 Catálogo público: Portada, Main › Catálogo (barra de filtros `m-barra`), Main › Paquetes y ficha de detalle.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] El catálogo copia los filtros a la URL (`?destino=…&page=…`), así un enlace reproduce la búsqueda.
- [x] Los precios y fechas se formatean con `core/format.js` (es-CO, COP).
- [x] Si el paquete no existe, la ficha de detalle pasa a `data-state="empty"` con enlace al catálogo.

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
