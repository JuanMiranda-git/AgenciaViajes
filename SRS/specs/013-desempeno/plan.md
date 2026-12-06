# Plan de implementación — Medición del desempeño

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `013-desempeno`
- **Rama de feature**: `013-desempeno`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/013-desempeno/spec.md`

## Resumen

Recopila la retroalimentación de los clientes y genera reportes e indicadores sobre paquetes, itinerarios, transporte, reservas y ventas, para decidir precios, promociones y mejoras del servicio. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Recopilar la retroalimentación de los viajes (Prioridad: P2) · HU-69
- Historia 2 — Analizar la retroalimentación (Prioridad: P3) · HU-70
- Historia 3 — Generar informes personalizados (Prioridad: P2) · HU-71
- Historia 4 — Generar reportes de reservas e ingresos (Prioridad: P2) · HU-72
- Historia 5 — Consultar el tablero de indicadores (Prioridad: P2) · HU-73

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/013-desempeno/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Encuesta) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

### 3. Implementación del backend (capas)
Implementar siguiendo la arquitectura del proyecto (ruta → controlador → servicio → modelo):
- Rutas: montar endpoints bajo `/api/v1` con el prefijo del recurso y validación de parámetros.
- Controladores: parsear entrada, delegar al servicio y responder con el formato `{ ok, data, meta/error }`.
- Servicios: aplicar reglas de negocio, validaciones y transiciones de estado descritas en la spec.
- Modelos: consultas SQL parametrizadas y manejo de restricciones de integridad.

### 4. Reglas de negocio y seguridad
Aplicar las reglas de negocio propias del módulo (validaciones, unicidad, estados, cálculos) y los controles transversales: autenticación JWT donde corresponda, autorización por permisos/rol, y registro en bitácora para operaciones sensibles.

### 5. Integración y montaje en la aplicación
Registrar las rutas del módulo en `BACKEND/src/config/app.js` siguiendo el patrón existente, verificar el arranque del servidor y la resolución correcta de rutas.

### 6. Pruebas y verificación
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/013-desempeno/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE invitar a una encuesta de satisfacción a los clientes de reservas finalizadas, con calificaciones de 1 a 5 por aspecto y comentario. *(RF-DES-01 · HU-69)*
- **FR-002**: El sistema DEBE permitir responder de forma anónima o identificada, una sola vez por reserva. *(RF-DES-02 · HU-69)*
- **FR-003**: El sistema DEBE proteger la confidencialidad de la retroalimentación mostrando los datos del cliente solo cuando no es anónima. *(RF-DES-03 · HU-69)*
- **FR-004**: El sistema DEBE mostrar el promedio de calificaciones por aspecto, paquete y proveedor y su evolución mensual en gráficos. *(RF-DES-04 · HU-70)*
- **FR-005**: El sistema DEBE permitir categorizar los comentarios y filtrarlos por categoría. *(RF-DES-05 · HU-70)*
- **FR-006**: El sistema DEBE resaltar como área de mejora los aspectos con promedio inferior a 3. *(RF-DES-06 · HU-70)*
- **FR-007**: El sistema DEBE generar informes personalizados por periodo y paquetes con métricas seleccionables (reservas, ocupación, ingresos, calificación, uso de transporte) y recomendaciones escritas. *(RF-DES-07 · HU-71)*
- **FR-008**: El sistema DEBE exportar los informes a PDF y Excel. *(RF-DES-08 · HU-71)*
- **FR-009**: El sistema DEBE enviar los informes por correo a los destinatarios indicados. *(RF-DES-09 · HU-71)*
- **FR-010**: El sistema DEBE generar reportes diarios y semanales de reservas confirmadas, ingresos y cancelaciones. *(RF-DES-10 · HU-72)*
- **FR-011**: El sistema DEBE generar el reporte de uso por proveedor (reservas y pasajeros) en un periodo. *(RF-DES-11 · HU-72)*
- **FR-012**: El sistema DEBE exportar los reportes a PDF, Excel y CSV. *(RF-DES-12 · HU-72)*
- **FR-013**: El sistema DEBE mostrar un tablero con reservas, ingresos comparados con el periodo anterior, ocupación de cupos, paquetes más vendidos, calificación promedio, PQR abiertas y contratos por vencer. *(RF-DES-13 · HU-73)*
- **FR-014**: El sistema DEBE recalcular los indicadores según el periodo seleccionado. *(RF-DES-14 · HU-73)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/encuestas` | Recopilar la retroalimentación de los viajes | HU-69 |
| GET | `/api/v1/encuestas/pendientes` | Listar o consultar pendientes | HU-69 |
| GET | `/api/v1/desempeno/retroalimentacion?desde&hasta&paquete&proveedor` | Analizar la retroalimentación | HU-70 |
| PATCH | `/api/v1/encuestas/:id/categoria` | Actualizar categoria | HU-70 |
| POST | `/api/v1/desempeno/informes` | Generar informes personalizados | HU-71 |
| GET | `/api/v1/desempeno/informes/:id?formato` | Consultar detalle (informes) | HU-71 |
| POST | `/api/v1/desempeno/informes/:id/envio` | Registrar (envio) | HU-71 |
| GET | `/api/v1/reportes/reservas?periodo&desde&hasta&formato` | Generar reportes de reservas e ingresos | HU-72 |
| GET | `/api/v1/reportes/proveedores?desde&hasta&formato` | Listar o consultar proveedores | HU-72 |
| GET | `/api/v1/indicadores?periodo` | Consultar el tablero de indicadores | HU-73 |

## Criterios de éxito

- **SC-001**: El 100 % de las reservas finalizadas recibe la invitación a la encuesta.
- **SC-002**: El Administrador genera y envía un informe personalizado en menos de 3 minutos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `63ca0a2` | feat(013): desempeno - encuestas, retroalimentacion, informes, reportes e indicadores |
| `51409c6` | feat(013-desempeno): desempeno |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Encuestas de satisfacción del cliente, retroalimentación, informes de desempeño, reportes e indicadores.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Personal_Dashboard/encuestas.html` | Cliente | `pages/personal-encuestas.page.js` | Lista de reservas propias y formulario de encuesta |
| `HTML/Management_Dashboard/desempeno.html` | Administrador | `pages/mgmt-desempeno.page.js` + `core/bind.js` | Reportes de reservas y proveedores, retroalimentación, encuestas pendientes y categorizar, informes (generar, ver, enviar) y tabla de informes |
| `HTML/Management_Dashboard/index.html` | Administrador | `pages/mgmt-index.page.js` | Indicadores en el resumen |
| `HTML/Worker_Dashboard/desempeno.html` | Agente de viajes | `pages/worker.page.js` | Indicadores, retroalimentación y encuestas pendientes en solo lectura |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-69 Responder encuesta | Personal › Encuestas | `encuestas.crear`, `clientes.obtenerPropiasReservas` |
| HU-70 Retroalimentación y categorización | Gestión › Desempeño | `desempeno.retroalimentacion`, `encuestas.listarPendientes`, `encuestas.categorizar` |
| HU-71 Informes de desempeño | Gestión › Desempeño | `desempeno.generarInforme`, `desempeno.obtenerInforme`, `desempeno.enviarInforme`, `informesDesempeno.*` |
| HU-72 Reportes | Gestión › Desempeño | `reportes.reservas`, `reportes.proveedores` |
| HU-73 Indicadores | Gestión › Resumen y Agente › Desempeño | `indicadores.obtener` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (15 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `reportes.reservas` | GET | `/api/v1/reportes/reservas` | desempeno:ver | `reportes.fetch.js#reservas` | `Management_Dashboard/desempeno.html` |
| `reportes.proveedores` | GET | `/api/v1/reportes/proveedores` | desempeno:ver | `reportes.fetch.js#proveedores` | `Management_Dashboard/desempeno.html` |
| `desempeno.retroalimentacion` | GET | `/api/v1/desempeno/retroalimentacion` | desempeno:ver | `desempeno.fetch.js#retroalimentacion` | `Management_Dashboard/desempeno.html`, `Worker_Dashboard/desempeno.html` |
| `desempeno.generarInforme` | POST | `/api/v1/desempeno/informes` | desempeno:crear | `desempeno.fetch.js#generarInforme` | `Management_Dashboard/desempeno.html` |
| `desempeno.obtenerInforme` | GET | `/api/v1/desempeno/informes/:id` | desempeno:ver | `desempeno.fetch.js#obtenerInforme` | `Management_Dashboard/desempeno.html` |
| `desempeno.enviarInforme` | POST | `/api/v1/desempeno/informes/:id/envio` | desempeno:ver | `desempeno.fetch.js#enviarInforme` | `Management_Dashboard/desempeno.html` |
| `encuestas.listarPendientes` | GET | `/api/v1/encuestas/pendientes` | desempeno:ver | `encuestas.fetch.js#listarPendientes` | `Management_Dashboard/desempeno.html`, `Worker_Dashboard/desempeno.html` |
| `encuestas.crear` | POST | `/api/v1/encuestas` | AUTH | `encuestas.fetch.js#crear` | `Personal_Dashboard/encuestas.html` |
| `encuestas.categorizar` | PATCH | `/api/v1/encuestas/:id/categoria` | desempeno:editar | `encuestas.fetch.js#categorizar` | `Management_Dashboard/desempeno.html` |
| `indicadores.obtener` | GET | `/api/v1/indicadores` | desempeno:ver | `indicadores.fetch.js#obtener` | `Management_Dashboard/index.html`, `Worker_Dashboard/desempeno.html` |
| `informesDesempeno.crear` | POST | `/api/v1/informes-desempeno` | PUBLIC* | `informesDesempeno.fetch.js#crear` | `Management_Dashboard/desempeno.html` |
| `informesDesempeno.listar` | GET | `/api/v1/informes-desempeno` | PUBLIC* | `informesDesempeno.fetch.js#listar` | `Management_Dashboard/desempeno.html` |
| `informesDesempeno.obtener` | GET | `/api/v1/informes-desempeno/:id` | PUBLIC* | `informesDesempeno.fetch.js#obtener` | `Management_Dashboard/desempeno.html` |
| `informesDesempeno.actualizar` | PUT | `/api/v1/informes-desempeno/:id` | PUBLIC* | `informesDesempeno.fetch.js#actualizar` | `Management_Dashboard/desempeno.html` |
| `informesDesempeno.eliminar` | DELETE | `/api/v1/informes-desempeno/:id` | PUBLIC* | `informesDesempeno.fetch.js#eliminar` | `Management_Dashboard/desempeno.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`desempeno.fetch.js`, `encuestas.fetch.js`, `indicadores.fetch.js`, `informesDesempeno.fetch.js`, `reportes.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Personal_Dashboard/encuestas.html`, `HTML/Management_Dashboard/desempeno.html`, `HTML/Management_Dashboard/index.html`, `HTML/Worker_Dashboard/desempeno.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

### 4. Enlace de datos
Listas declarativas `section.o-crud[data-list="recurso.función"]` con `data-autoload`, `data-paginated` y filtros `form.m-filtros`; acciones `form[data-action]` con `data-params`, `data-refresh` y `data-result`. `core/bind.js` las conecta; el controlador de página solo agrega lo específico.

### 5. Acceso y sesión
Guarda de rol al cargar la página (`guard-*.page.js`, `requireRole`). El token viaja en `Authorization: Bearer`; ante un 401 se cierra la sesión y se vuelve a `login.html?motivo=sesion-expirada`. Los permisos finos los aplica el backend (403).

### 6. Estilos
Solo clases existentes de las capas `CSS/01_atoms`, `02_molecules` y `03_organisms`, con los tokens de `a01-root.css` (diseño Quiet Luxury, `FRONTEND/docs/design.md`). JavaScript no asigna clases ni estilos: solo texto, `data-*` y `aria-*`.

### 7. Pruebas y verificación
`node tools/verify-coverage.mjs` (191/191), recorrido manual con `FRONTEND/docs/qa-checklist.md`, estados vacío/error/cargando, anchos de 320 a 1440 px sin desbordamiento, y `sloplint` sin FAIL.

### 8. Documentación y cierre
Actualizar `FRONTEND/docs/endpoint-coverage.md`, `api-contract-notes.md` (hallazgos), el `README.md` de la raíz, `PROJECT_GUIDE.md` y este plan.

## B.6 Reglas de interfaz

- Cada región de datos expone su estado en `data-state`; los mensajes de error vienen del backend y se muestran sin inventar texto.
- Las acciones destructivas exigen la casilla `_confirmar`.
- El cliente elige la reserva a evaluar de su propia lista; la calificación se elige en una lista desplegable (`select`).

## B.7 Limitaciones y pendientes

- `/encuestas/pendientes` no filtra por cliente (G12), por eso el área del cliente no lo usa.
- `POST /encuestas` toma `id_cliente` del cuerpo; el backend no lo cruza con el token.
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 15 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
