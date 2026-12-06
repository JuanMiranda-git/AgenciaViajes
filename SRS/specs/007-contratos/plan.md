# Plan de implementación — Contratos con proveedores

> **Cómo leer este documento.** Las secciones iniciales son comunes. La **PARTE A — BACKEND** cubre la API REST y la **PARTE B — FRONTEND** cubre la interfaz web. Cada parte empieza con un encabezado de primer nivel y una franja de color.

## Información de la especificación

- **Spec**: `007-contratos`
- **Rama de feature**: `007-contratos`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/007-contratos/spec.md`

## Resumen

Administra los contratos y acuerdos con los proveedores (vigencia, condiciones, tarifas pactadas) y sus otrosíes, para garantizar condiciones favorables de servicio y costos y asignar solo proveedores con contrato vigente. Actores: Administrador.

## Historias de usuario

- Historia 1 — Registrar un contrato con un proveedor (Prioridad: P1) · HU-41
- Historia 2 — Consultar contratos (Prioridad: P2) · HU-42
- Historia 3 — Actualizar un contrato o registrar un otrosí (Prioridad: P2) · HU-43
- Historia 4 — Recibir alertas de vencimiento de contratos (Prioridad: P3) · HU-44

---

# PARTE A — BACKEND (API REST · carpeta `BACKEND/`)

> 🟦 **BACKEND.** Todo lo que sigue, hasta la línea «PARTE B — FRONTEND», describe la API REST (Node.js + Express + MySQL) de la carpeta `BACKEND/`.

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/007-contratos/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Contrato, Otrosi) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/007-contratos/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir registrar contratos con proveedor, fecha de inicio, fecha de fin, condiciones, valor pactado opcional y documento PDF opcional. *(RF-CON-01 · HU-41)*
- **FR-002**: El sistema DEBE validar campos obligatorios y que la fecha de fin sea posterior a la de inicio. *(RF-CON-02 · HU-41)*
- **FR-003**: El sistema DEBE impedir contratos superpuestos en el tiempo para el mismo proveedor. *(RF-CON-03 · HU-41)*
- **FR-004**: El sistema DEBE listar los contratos con proveedor, fechas y estado calculado, con filtros por proveedor, rango de fechas y estado. *(RF-CON-04 · HU-42)*
- **FR-005**: El sistema DEBE informar cuando no haya contratos que cumplan el filtro. *(RF-CON-05 · HU-42)*
- **FR-006**: El sistema DEBE permitir editar las condiciones de un contrato y registrar otrosíes numerados con fecha, descripción, nueva fecha de fin opcional y documento. *(RF-CON-06 · HU-43)*
- **FR-007**: El sistema DEBE recalcular la vigencia del contrato con el último otrosí. *(RF-CON-07 · HU-43)*
- **FR-008**: El sistema DEBE impedir otrosíes sobre contratos finalizados. *(RF-CON-08 · HU-43)*
- **FR-009**: El sistema DEBE alertar diariamente los contratos que vencen en los próximos 30 días y los vencidos con servicios en uso. *(RF-CON-09 · HU-44)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/contratos` | Registrar un contrato con un proveedor | HU-41 |
| GET | `/api/v1/contratos?page&limit&proveedor&estado&desde&hasta` | Consultar contratos | HU-42 |
| GET | `/api/v1/contratos/:id` | Consultar detalle (contratos) | HU-42 |
| PUT | `/api/v1/contratos/:id` | Actualizar un contrato o registrar un otrosí | HU-43 |
| POST | `/api/v1/contratos/:id/otrosies` | Registrar (otrosies) | HU-43 |
| GET | `/api/v1/contratos/por-vencer?dias=30` | Recibir alertas de vencimiento de contratos | HU-44 |

## Criterios de éxito

- **SC-001**: El 100 % de los contratos muestra el estado correcto según sus fechas y otrosíes.
- **SC-002**: El Administrador recibe aviso 30 días antes de cada vencimiento.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `7f234ce` | feat(007): contratos - CRUD, otrosies, alertas de vencimiento y validacion de solape |
| `b453123` | feat(007-contratos): contratos |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |

---

# PARTE B — FRONTEND (sitio web · carpeta `FRONTEND/`)

> 🟩 **FRONTEND.** Desde aquí hasta el final, el documento describe la interfaz web de la carpeta `FRONTEND/`: HTML estático, CSS en tres capas y JavaScript con módulos ES, sin framework ni paso de compilación. Consume la API descrita en la Parte A.

## B.1 Alcance del frontend

Contratos con proveedores, otrosíes, alertas de vencimiento y el aviso de contratos por vencer en el resumen.

## B.2 Pantallas

| Página | Rol | Controlador (`HTML/JavaScript_Fetch/`) | Contenido |
|---|---|---|---|
| `HTML/Management_Dashboard/contratos.html` | Administrador | `pages/mgmt-contratos.page.js` + `core/bind.js` | Lista con filtros, modal de creación, Actualizar, «Por vencer», «Registrar otrosí», tablas CRUD de `otrosies` y `alertasContrato` |
| `HTML/Management_Dashboard/index.html` | Administrador | `pages/mgmt-index.page.js` | Bloque «Contratos por vencer» |

## B.3 Historias de usuario → interfaz

| Historia | Dónde se resuelve en la interfaz | Operaciones |
|---|---|---|
| HU-41 / HU-42 Registrar, editar y consultar contratos | Gestión › Contratos | `contratos.crear`, `contratos.listar`, `contratos.obtener`, `contratos.actualizar` |
| HU-43 Otrosí | Formulario «Registrar otrosí» y tabla de otrosíes | `contratos.registrarOtrosi`, `otrosies.*` |
| HU-44 Contratos por vencer y alertas | Lista «Por vencer», tabla de alertas y Resumen | `contratos.porVencer`, `alertasContrato.*` |

## B.4 Operaciones de la API consumidas

Fuente: `FRONTEND/HTML/JavaScript_Fetch/endpoint-manifest.js` (16 operaciones de esta especificación). `PUBLIC*` = router genérico que hoy responde sin token. Cada operación tiene un wrapper y la consola de API de Gestión también puede ejecutarla.

| Operación (`recurso.función`) | Método | Ruta | Acceso | Wrapper | Pantallas |
|---|---|---|---|---|---|
| `contratos.crear` | POST | `/api/v1/contratos` | contratos:crear | `contratos.fetch.js#crear` | `Management_Dashboard/contratos.html` |
| `contratos.listar` | GET | `/api/v1/contratos` | contratos:ver | `contratos.fetch.js#listar` | `Management_Dashboard/contratos.html` |
| `contratos.porVencer` | GET | `/api/v1/contratos/por-vencer` | contratos:ver | `contratos.fetch.js#porVencer` | `Management_Dashboard/contratos.html`, `Management_Dashboard/index.html` |
| `contratos.obtener` | GET | `/api/v1/contratos/:id` | contratos:ver | `contratos.fetch.js#obtener` | `Management_Dashboard/contratos.html` |
| `contratos.actualizar` | PUT | `/api/v1/contratos/:id` | contratos:editar | `contratos.fetch.js#actualizar` | `Management_Dashboard/contratos.html` |
| `contratos.registrarOtrosi` | POST | `/api/v1/contratos/:id/otrosies` | contratos:editar | `contratos.fetch.js#registrarOtrosi` | `Management_Dashboard/contratos.html` |
| `otrosies.crear` | POST | `/api/v1/otrosies` | PUBLIC* | `otrosies.fetch.js#crear` | `Management_Dashboard/contratos.html` |
| `otrosies.listar` | GET | `/api/v1/otrosies` | PUBLIC* | `otrosies.fetch.js#listar` | `Management_Dashboard/contratos.html` |
| `otrosies.obtener` | GET | `/api/v1/otrosies/:id` | PUBLIC* | `otrosies.fetch.js#obtener` | `Management_Dashboard/contratos.html` |
| `otrosies.actualizar` | PUT | `/api/v1/otrosies/:id` | PUBLIC* | `otrosies.fetch.js#actualizar` | `Management_Dashboard/contratos.html` |
| `otrosies.eliminar` | DELETE | `/api/v1/otrosies/:id` | PUBLIC* | `otrosies.fetch.js#eliminar` | `Management_Dashboard/contratos.html` |
| `alertasContrato.crear` | POST | `/api/v1/alertas-contrato` | PUBLIC* | `alertasContrato.fetch.js#crear` | `Management_Dashboard/contratos.html` |
| `alertasContrato.listar` | GET | `/api/v1/alertas-contrato` | PUBLIC* | `alertasContrato.fetch.js#listar` | `Management_Dashboard/contratos.html` |
| `alertasContrato.obtener` | GET | `/api/v1/alertas-contrato/:id` | PUBLIC* | `alertasContrato.fetch.js#obtener` | `Management_Dashboard/contratos.html` |
| `alertasContrato.actualizar` | PUT | `/api/v1/alertas-contrato/:id` | PUBLIC* | `alertasContrato.fetch.js#actualizar` | `Management_Dashboard/contratos.html` |
| `alertasContrato.eliminar` | DELETE | `/api/v1/alertas-contrato/:id` | PUBLIC* | `alertasContrato.fetch.js#eliminar` | `Management_Dashboard/contratos.html` |

## B.5 Plan de ejecución (frontend)

### 1. Preparación
Leer la Parte A y `spec.md`, confirmar en `BACKEND/src/config/app.js` y en `BACKEND/src/routes/` las rutas, permisos y cuerpos, y registrar cada operación en `endpoint-manifest.js`.

### 2. Capa de acceso a la API
Un wrapper por recurso (`alertasContrato.fetch.js`, `contratos.fetch.js`, `otrosies.fetch.js`). Cada función llama a `request()` de `core/http.js`, el único archivo con `fetch`. `http.js` normaliza el sobre (`main`, `crud` o `weather`) a `{ ok, status, data, meta, mensaje, error }` y devuelve `blob` para los PDF.

### 3. Maquetación
Páginas: `HTML/Management_Dashboard/contratos.html`, `HTML/Management_Dashboard/index.html`. HTML semántico con regiones `data-state` y vistas `[data-estado-vista]` (idle, loading, empty, error, ready), plantillas `<template>` para las filas y modales `:target` para crear.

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
- Eliminar un otrosí o una alerta exige `_confirmar`.
- Las fechas se muestran en formato local (es-CO).

## B.7 Limitaciones y pendientes

- Los routers genéricos `/otrosies` y `/alertas-contrato` responden sin token (G4).
- Las pantallas de Gestión y Agente se verificaron en maquetación; falta la verificación en vivo con cuentas de administrador y agente.

## B.8 Estado

Implementado en `FRONTEND/`. Las 16 operaciones de esta especificación tienen wrapper y pantalla (verificado con `tools/verify-coverage.mjs`). Visión general en el `README.md` de la raíz; detalle técnico (consumo de la API, endpoints y pantallas) en `PROJECT_GUIDE.md`.
