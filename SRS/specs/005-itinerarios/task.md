# Tareas — Itinerarios

Checklist derivado de `SRS/specs/005-itinerarios/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [x] Revisar la especificación `SRS/specs/005-itinerarios/spec.md` y sus criterios de aceptación.
- [x] Confirmar dependencias con otros módulos y el orden de implementación.
- [x] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [x] Definir/validar el modelo y restricciones de **Itinerario**.
- [x] Definir/validar el modelo y restricciones de **ActividadItinerario**.
- [x] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [x] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [x] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [x] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [x] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [x] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [x] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [x] Implementar/validar FR-001: El sistema DEBE permitir crear itinerarios asociados a un paquete con nombre (≤100, sin HTML), descripción (≤500), tipo, actividades (mín...
- [x] Implementar/validar FR-002: El sistema DEBE validar que la duración coincida con el rango de fechas y que este quede dentro de las fechas del paquete. *(RF-ITI-02 · ...
- [x] Implementar/validar FR-003: El sistema DEBE mostrar confirmación al guardar y llevar al listado o a la edición del itinerario. *(RF-ITI-03 · HU-29)*
- [x] Implementar/validar FR-004: El sistema DEBE listar los itinerarios con nombre, paquete, tipo, actividades, fechas, precio por persona y estado, paginados y filtrable...
- [x] Implementar/validar FR-005: El sistema DEBE buscar itinerarios por palabras clave en nombre y destino del paquete y mostrar un mensaje cuando no haya resultados. *(R...
- [x] Implementar/validar FR-006: El sistema DEBE permitir editar un itinerario con el formulario precargado y las validaciones de la creación. *(RF-ITI-06 · HU-32)*
- [x] Implementar/validar FR-007: El sistema DEBE permitir cancelar la edición sin guardar. *(RF-ITI-07 · HU-32)*
- [x] Implementar/validar FR-008: El sistema DEBE mostrar el detalle del itinerario con las actividades agrupadas por día, horario y lugar. *(RF-ITI-08 · HU-33)*
- [x] Implementar/validar FR-009: El sistema DEBE mostrar a los clientes solo itinerarios activos de paquetes publicados. *(RF-ITI-09 · HU-33)*
- [x] Implementar/validar FR-010: El sistema DEBE permitir cambiar el estado de un itinerario con confirmación y reflejarlo de inmediato en listados y catálogo. *(RF-ITI-1...
- [x] Implementar/validar FR-011: El sistema DEBE exigir actividades en todos los días para activar un itinerario. *(RF-ITI-11 · HU-34)*
- [x] Implementar/validar FR-012: El sistema DEBE permitir registrar, editar y eliminar actividades del itinerario con día, hora de inicio, hora de fin, actividad, lugar y...
- [x] Implementar/validar los requerimientos funcionales restantes (1 adicionales) según la spec.

## 5. Pruebas

- [x] Probar endpoints con casos felices (Postman/curl).
- [x] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [x] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [x] Registrar resultados en `Pruebas/specs/005-itinerarios/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [x] Actualizar documentación de endpoints/README si aplica.
- [x] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [x] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/005-itinerarios/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/005-itinerarios/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 8 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `actividades.fetch.js`: `actualizar`, `eliminar`.
- [x] `itinerarios.fetch.js`: `listar`, `obtener`, `actualizar`, `cambiarEstado`, `agregarActividad`.
- [x] `paquetes.fetch.js`: `crearItinerario`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Management_Dashboard/paquetes.html` (Administrador): Formulario «Crear itinerario» del paquete.
- [x] `HTML/Management_Dashboard/itinerarios.html` (Administrador): Lista con filtros, Consultar, Actualizar, Cambiar estado, Agregar actividad, Actualizar y Eliminar actividad.
- [x] `HTML/Main/paquete-detalle.html` (Público): Etapas del itinerario numeradas.
- [x] `HTML/Worker_Dashboard/agenda.html` (Agente de viajes): Itinerarios en solo lectura.

## B4. Historias de usuario en la interfaz

- [x] HU-29 Crear itinerario: Gestión › Paquetes, «Crear itinerario».
- [x] HU-30 a HU-34 Listar, filtrar, editar, ver y cambiar estado: Gestión › Itinerarios.
- [x] HU-35 Actividades: Gestión › Itinerarios, «Agregar actividad» y acciones de actividad.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] Eliminar una actividad exige la casilla `_confirmar`.
- [x] La ficha pública solo lee el itinerario que trae `catalogo.obtenerPaquete`; no hace llamadas adicionales.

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
