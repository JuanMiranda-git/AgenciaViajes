# Feature Specification: Proveedores

**Feature Branch**: `006-proveedores`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.6 · **Historias**: HU-36 – HU-40  
**Input**: "Centraliza la información de hoteles, aerolíneas, empresas de transporte, guías turísticos y otros proveedores, y los servicios que ofrecen, para controlar las relaciones comerciales. Actores: Administrador."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Registrar un proveedor (Prioridad: P1) · HU-36

**Como** Administrador, **quiero** registrar un proveedor con nombre, NIT, tipo, contacto y dirección, **para** tener un registro completo de proveedores para su gestión y seguimiento.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite tener un registro completo de proveedores para su gestión y seguimiento.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/proveedores` y en la pantalla «Proveedores › Nuevo proveedor», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que ingreso «Transportes Sabaneta SAS», NIT 900123456-7, tipo transporte, contacto, teléfono, correo y dirección, **cuando** confirmo, **entonces** el sistema crea el proveedor activo y muestra «Proveedor añadido exitosamente».
2. **Dado** que el NIT ya está registrado, **cuando** intento guardar, **entonces** el sistema responde «Ya existe un proveedor con ese NIT» (409).
3. **Dado** que falta un campo obligatorio o el correo es inválido, **cuando** intento guardar, **entonces** el sistema lo señala (422).

### Historia 2 — Consultar proveedores (Prioridad: P1) · HU-37

**Como** Administrador, **quiero** ver y filtrar la lista de proveedores, **para** acceder a su información cuando la necesito.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite acceder a su información cuando la necesito.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/proveedores?page&limit&q&tipo&estado`, `GET /api/v1/proveedores/:id` y en la pantalla «Proveedores (listado); Proveedores › Detalle», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** proveedores registrados, **cuando** abro Proveedores, **entonces** veo nombre, tipo, contacto, teléfono, estado y estado del contrato, paginados.
2. **Dado** el listado, **cuando** filtro por tipo «hotel» y estado activo y busco «Américas», **entonces** solo veo los que cumplen los criterios.
3. **Dado** que no hay proveedores o todos están inactivos, **cuando** consulto con el filtro de activos, **entonces** veo «No hay proveedores disponibles».
4. **Dado** un proveedor, **cuando** abro su detalle, **entonces** veo sus datos, servicios, contratos y transportes.

### Historia 3 — Actualizar un proveedor (Prioridad: P2) · HU-38

**Como** Administrador, **quiero** modificar los datos de un proveedor, **para** mantener precisa su información.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite mantener precisa su información.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PUT /api/v1/proveedores/:id` y en la pantalla «Proveedores › Editar», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un proveedor, **cuando** cambio su teléfono y confirmo, **entonces** el sistema guarda el cambio y muestra «Cambios guardados exitosamente».
2. **Dado** que cambio el NIT por uno ya registrado, **cuando** confirmo, **entonces** el sistema responde 409.
3. **Dado** que dejo vacío un campo obligatorio, **cuando** confirmo, **entonces** el sistema lo señala (422).

### Historia 4 — Cambiar el estado de un proveedor (Prioridad: P2) · HU-39

**Como** Administrador, **quiero** activar o inactivar un proveedor, **para** dejar de asignar proveedores con los que ya no se trabaja.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite dejar de asignar proveedores con los que ya no se trabaja.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PATCH /api/v1/proveedores/:id/estado`, `DELETE /api/v1/proveedores/:id` y en la pantalla «Proveedores (acción Cambiar estado)», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un proveedor sin servicios en paquetes publicados ni transportes futuros, **cuando** lo inactivo y confirmo, **entonces** deja de ofrecerse en las asignaciones.
2. **Dado** un proveedor con transportes programados futuros, **cuando** intento inactivarlo, **entonces** el sistema lo impide y lista los compromisos (409).

### Historia 5 — Registrar los servicios de un proveedor (Prioridad: P2) · HU-40

**Como** Administrador, **quiero** registrar los servicios que ofrece cada proveedor con su tarifa, **para** armar paquetes con servicios y costos reales.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite armar paquetes con servicios y costos reales.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/proveedores/:id/servicios`, `POST /api/v1/proveedores/:id/servicios`, `PUT /api/v1/servicios-proveedor/:id` y en la pantalla «Proveedores › Detalle › Servicios», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** el proveedor Hotel Las Américas, **cuando** registro «Habitación doble» de tipo hotel con tarifa $ 300.000 por noche, **entonces** el servicio queda activo y disponible para asociarlo a paquetes.
2. **Dado** una tarifa negativa, **cuando** guardo, **entonces** el sistema la rechaza (422).
3. **Dado** un servicio, **cuando** lo inactivo, **entonces** deja de ofrecerse para nuevos paquetes sin afectar los existentes.

### Casos límite (Edge Cases)

- Un proveedor inactivo aparece en contratos históricos: se sigue mostrando en las consultas, pero no se ofrece para nuevas asignaciones.
- Se registra un proveedor sin RNT: se permite, y el sistema lo marca como «RNT pendiente».

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir registrar proveedores con nombre, NIT, tipo, RNT opcional, contacto, teléfono, correo, dirección y ciudad. *(RF-PRO-01 · HU-36)*
- **FR-002**: El sistema DEBE validar los campos obligatorios y la unicidad del NIT. *(RF-PRO-02 · HU-36)*
- **FR-003**: El sistema DEBE confirmar el registro con un mensaje. *(RF-PRO-03 · HU-36)*
- **FR-004**: El sistema DEBE listar los proveedores con nombre, tipo, contacto, estado y estado del contrato, con búsqueda por nombre o NIT y filtros por tipo y estado. *(RF-PRO-04 · HU-37)*
- **FR-005**: El sistema DEBE informar cuando no haya proveedores disponibles con los filtros aplicados. *(RF-PRO-05 · HU-37)*
- **FR-006**: El sistema DEBE mostrar el detalle del proveedor con sus servicios, contratos y transportes. *(RF-PRO-06 · HU-37)*
- **FR-007**: El sistema DEBE permitir editar los datos de un proveedor con las validaciones del registro. *(RF-PRO-07 · HU-38)*
- **FR-008**: El sistema DEBE confirmar la actualización con un mensaje. *(RF-PRO-08 · HU-38)*
- **FR-009**: El sistema DEBE permitir cambiar el estado de un proveedor con confirmación. *(RF-PRO-09 · HU-39)*
- **FR-010**: El sistema DEBE impedir inactivar proveedores con servicios en paquetes publicados o transportes programados futuros. *(RF-PRO-10 · HU-39)*
- **FR-011**: El sistema DEBE permitir registrar, editar e inactivar servicios de un proveedor con nombre, tipo, tarifa y unidad. *(RF-PRO-11 · HU-40)*
- **FR-012**: El sistema DEBE ofrecer para los paquetes solo servicios activos de proveedores activos. *(RF-PRO-12 · HU-40)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5.

### Entidades clave (Key Entities)

- **Proveedor**: Prestador de servicios turísticos. Atributos: id_proveedor, nombre, nit, tipo, rnt, contacto_nombre, telefono, correo, direccion, ciudad, estado.
- **ServicioProveedor**: Servicio que ofrece un proveedor. Atributos: id_servicio_proveedor, id_proveedor, nombre, tipo, tarifa, unidad, estado.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El Administrador registra un proveedor con sus servicios en menos de 3 minutos.
- **SC-002**: El 100 % de las asignaciones a paquetes usa proveedores activos.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 001-roles-permisos.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/proveedores` | Registrar un proveedor | HU-36 |
| GET | `/api/v1/proveedores?page&limit&q&tipo&estado` | Consultar proveedores | HU-37 |
| GET | `/api/v1/proveedores/:id` | Consultar detalle (proveedores) | HU-37 |
| PUT | `/api/v1/proveedores/:id` | Actualizar un proveedor | HU-38 |
| PATCH | `/api/v1/proveedores/:id/estado` | Cambiar el estado de un proveedor | HU-39 |
| DELETE | `/api/v1/proveedores/:id` | (inactivación lógica) | HU-39 |
| GET | `/api/v1/proveedores/:id/servicios` | Registrar los servicios de un proveedor | HU-40 |
| POST | `/api/v1/proveedores/:id/servicios` | Registrar (servicios) | HU-40 |
| PUT | `/api/v1/servicios-proveedor/:id` | Actualizar (servicios proveedor) | HU-40 |

**Pantallas (frontend vanilla):**

- Proveedores › Nuevo proveedor — HU-36
- Proveedores (listado); Proveedores › Detalle — HU-37
- Proveedores › Editar — HU-38
- Proveedores (acción Cambiar estado) — HU-39
- Proveedores › Detalle › Servicios — HU-40

**Modelo de datos (lógico):**

*Proveedor*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_proveedor | INT | PK |
| nombre | VARCHAR(100) | obligatorio |
| nit | VARCHAR(15) | obligatorio, único |
| tipo | ENUM('hotel','aerolinea','transporte','guia','operador','otro') |  |
| rnt | VARCHAR(20) | opcional (Registro Nacional de Turismo) |
| contacto_nombre | VARCHAR(100) |  |
| telefono | VARCHAR(15) | obligatorio |
| correo | VARCHAR(100) | obligatorio |
| direccion | VARCHAR(150) |  |
| ciudad | VARCHAR(60) |  |
| estado | ENUM('activo','inactivo') |  |

*ServicioProveedor*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_servicio_proveedor | INT | PK |
| id_proveedor | INT | FK |
| nombre | VARCHAR(100) | obligatorio |
| tipo | ENUM('vuelo','hotel','actividad','traslado','seguro','alimentacion') |  |
| tarifa | DECIMAL(12,2) | ≥ 0 |
| unidad | ENUM('persona','noche','trayecto','servicio') |  |
| estado | ENUM('activo','inactivo') |  |

**Reglas de negocio:**

- **RN-13**: El NIT del proveedor es único.
- **RN-14**: No se puede inactivar un proveedor con servicios asociados a paquetes publicados o transportes programados futuros.

**Validaciones de campos por historia:**

- HU-36: nombre (3–100); nit (formato 9 dígitos + dígito de verificación, único); tipo (hotel | aerolínea | transporte | guía | operador | otro); rnt (opcional, ≤20); contacto_nombre (≤100); telefono (7–15 dígitos); correo (formato válido); direccion (≤150); ciudad (≤60)

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-36 | RF-PRO-01, RF-PRO-02, RF-PRO-03 | HU_39 |
| 2 | HU-37 | RF-PRO-04, RF-PRO-05, RF-PRO-06 | HU_40 |
| 3 | HU-38 | RF-PRO-07, RF-PRO-08 | HU_41 |
| 4 | HU-39 | RF-PRO-09, RF-PRO-10 | Inferida (ficha) |
| 5 | HU-40 | RF-PRO-11, RF-PRO-12 | Inferida (ficha) |

