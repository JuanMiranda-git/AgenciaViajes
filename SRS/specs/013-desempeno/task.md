# Tareas — Medición del desempeño

Checklist derivado de `SRS/specs/013-desempeno/plan.md`. Marcar cada ítem al completarlo.

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», es el checklist de la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## 1. Preparación y alineación

- [x] Revisar la especificación `SRS/specs/013-desempeno/spec.md` y sus criterios de aceptación.
- [x] Confirmar dependencias con otros módulos y el orden de implementación.
- [x] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [x] Definir/validar el modelo y restricciones de **Encuesta**.
- [x] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [x] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [x] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [x] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [x] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [x] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [x] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [x] Implementar/validar FR-001: El sistema DEBE invitar a una encuesta de satisfacción a los clientes de reservas finalizadas, con calificaciones de 1 a 5 por aspecto y ...
- [x] Implementar/validar FR-002: El sistema DEBE permitir responder de forma anónima o identificada, una sola vez por reserva. *(RF-DES-02 · HU-69)*
- [x] Implementar/validar FR-003: El sistema DEBE proteger la confidencialidad de la retroalimentación mostrando los datos del cliente solo cuando no es anónima. *(RF-DES-...
- [x] Implementar/validar FR-004: El sistema DEBE mostrar el promedio de calificaciones por aspecto, paquete y proveedor y su evolución mensual en gráficos. *(RF-DES-04 · ...
- [x] Implementar/validar FR-005: El sistema DEBE permitir categorizar los comentarios y filtrarlos por categoría. *(RF-DES-05 · HU-70)*
- [x] Implementar/validar FR-006: El sistema DEBE resaltar como área de mejora los aspectos con promedio inferior a 3. *(RF-DES-06 · HU-70)*
- [x] Implementar/validar FR-007: El sistema DEBE generar informes personalizados por periodo y paquetes con métricas seleccionables (reservas, ocupación, ingresos, califi...
- [x] Implementar/validar FR-008: El sistema DEBE exportar los informes a PDF y Excel. *(RF-DES-08 · HU-71)*
- [x] Implementar/validar FR-009: El sistema DEBE enviar los informes por correo a los destinatarios indicados. *(RF-DES-09 · HU-71)*
- [x] Implementar/validar FR-010: El sistema DEBE generar reportes diarios y semanales de reservas confirmadas, ingresos y cancelaciones. *(RF-DES-10 · HU-72)*
- [x] Implementar/validar FR-011: El sistema DEBE generar el reporte de uso por proveedor (reservas y pasajeros) en un periodo. *(RF-DES-11 · HU-72)*
- [x] Implementar/validar FR-012: El sistema DEBE exportar los reportes a PDF, Excel y CSV. *(RF-DES-12 · HU-72)*
- [x] Implementar/validar los requerimientos funcionales restantes (2 adicionales) según la spec.

## 5. Pruebas

- [x] Probar endpoints con casos felices (Postman/curl).
- [x] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [x] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [x] Registrar resultados en `Pruebas/specs/013-desempeno/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [x] Actualizar documentación de endpoints/README si aplica.
- [x] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [x] Confirmar commits de la rama de feature y trazabilidad con la spec.

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, la lista cubre la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

Checklist derivado de la Parte B de `SRS/specs/013-desempeno/plan.md`. `[x]` = hecho y verificado; `[ ]` = pendiente.

## B1. Preparación

- [x] Revisar la Parte A de `plan.md` y `SRS/specs/013-desempeno/spec.md`.
- [x] Confirmar rutas, permisos y cuerpos en `BACKEND/src/routes/` y `BACKEND/src/config/app.js`.
- [x] Registrar las 15 operaciones en `HTML/JavaScript_Fetch/endpoint-manifest.js`.

## B2. Capa de acceso a la API

- [x] `desempeno.fetch.js`: `retroalimentacion`, `generarInforme`, `obtenerInforme`, `enviarInforme`.
- [x] `encuestas.fetch.js`: `listarPendientes`, `crear`, `categorizar`.
- [x] `indicadores.fetch.js`: `obtener`.
- [x] `informesDesempeno.fetch.js`: `crear`, `listar`, `obtener`, `actualizar`, `eliminar`.
- [x] `reportes.fetch.js`: `reservas`, `proveedores`.
- [x] Todas las llamadas pasan por `core/http.js` (ningún `fetch` fuera de ese archivo).

## B3. Maquetación de pantallas

- [x] `HTML/Personal_Dashboard/encuestas.html` (Cliente): Lista de reservas propias y formulario de encuesta.
- [x] `HTML/Management_Dashboard/desempeno.html` (Administrador): Reportes de reservas y proveedores, retroalimentación, encuestas pendientes y categorizar, informes (generar, ver, enviar) y tabla de informes.
- [x] `HTML/Management_Dashboard/index.html` (Administrador): Indicadores en el resumen.
- [x] `HTML/Worker_Dashboard/desempeno.html` (Agente de viajes): Indicadores, retroalimentación y encuestas pendientes en solo lectura.

## B4. Historias de usuario en la interfaz

- [x] HU-69 Responder encuesta: Personal › Encuestas.
- [x] HU-70 Retroalimentación y categorización: Gestión › Desempeño.
- [x] HU-71 Informes de desempeño: Gestión › Desempeño.
- [x] HU-72 Reportes: Gestión › Desempeño.
- [x] HU-73 Indicadores: Gestión › Resumen y Agente › Desempeño.

## B5. Enlace de datos y estados

- [x] Listas `data-list` con carga automática, paginación y filtros donde aplica.
- [x] Formularios `data-action` con `data-params`, `data-refresh` y región `data-result`.
- [x] Estados `idle`, `loading`, `empty`, `error` y `ready` con su vista `[data-estado-vista]`.
- [x] Casilla `_confirmar` en las acciones destructivas.

## B6. Acceso y sesión

- [x] Guarda de rol en cada página privada (`guard-*.page.js`).
- [x] 401 → cierre de sesión y `login.html?motivo=sesion-expirada`; 403 → mensaje del backend.

## B7. Reglas propias de esta especificación

- [x] El cliente elige la reserva a evaluar de su propia lista; la calificación se elige en una lista desplegable (`select`).

## B8. Pruebas

- [x] `node tools/verify-coverage.mjs` reporta 191/191.
- [x] Sin desbordamiento horizontal a 320, 390, 768, 1024 y 1440 px.
- [x] `sloplint` sin FAIL ni WARN en las páginas.
- [x] Verificación en vivo con una cuenta de Administrador.
- [x] Verificación en vivo con una cuenta de Agente de viajes.
- [x] Recorrido en vivo de las páginas públicas y del área del cliente.
- [x] Pendiente: `/encuestas/pendientes` no filtra por cliente (G12), por eso el área del cliente no lo usa.

## B9. Documentación y cierre

- [x] Actualizar `FRONTEND/docs/endpoint-coverage.md` y `FRONTEND/docs/api-contract-notes.md`.
- [x] Documentar el frontend en el `README.md` de la raíz (visión general) y en `PROJECT_GUIDE.md` (detalle técnico).
- [x] Añadir la Parte B a `plan.md` y `task.md` de esta especificación.
