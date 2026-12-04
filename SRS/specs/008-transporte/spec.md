# Feature Specification: Transporte

**Feature Branch**: `008-transporte`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.8 · **Historias**: HU-45 – HU-49  
**Input**: "Gestiona los medios de transporte de los proveedores (tipo de vehículo, capacidad, disponibilidad) y su programación para los paquetes, validando que el proveedor esté activo y con contrato vigente. Actores: Administrador."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Registrar un transporte (Prioridad: P1) · HU-45

**Como** Administrador, **quiero** registrar un transporte con su proveedor, tipo de vehículo, capacidad y disponibilidad, **para** organizar la logística del transporte de los paquetes.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite organizar la logística del transporte de los paquetes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/transportes` y en la pantalla «Transporte › Registrar transporte», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** el proveedor «Transportes Sabaneta SAS» activo con contrato en ejecución, **cuando** registro una buseta de placa TSX123 con capacidad 19, **entonces** el sistema crea el transporte disponible y muestra «Transporte añadido exitosamente».
2. **Dado** que falta la capacidad o es 0, **cuando** guardo, **entonces** el sistema lo señala (422).
3. **Dado** un proveedor inactivo o sin contrato en ejecución, **cuando** intento registrarle un transporte, **entonces** el sistema lo rechaza con «El proveedor no tiene contrato vigente» (409).
4. **Dado** que la placa ya existe para ese proveedor, **cuando** guardo, **entonces** el sistema responde 409.

### Historia 2 — Consultar transportes (Prioridad: P1) · HU-46

**Como** Administrador, **quiero** ver y filtrar la lista de transportes, **para** revisar y gestionar los transportes asignados a los paquetes.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite revisar y gestionar los transportes asignados a los paquetes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/transportes?page&limit&tipo&disponibilidad&proveedor&paquete`, `GET /api/v1/transportes/:id` y en la pantalla «Transporte (listado); Transporte › Detalle», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** transportes registrados, **cuando** abro Transporte, **entonces** veo proveedor, tipo de vehículo, placa, capacidad, disponibilidad y paquetes asignados, paginados.
2. **Dado** el listado, **cuando** filtro por tipo, disponibilidad o paquete, **entonces** solo veo los que cumplen.
3. **Dado** que no hay transportes registrados, **cuando** abro el listado, **entonces** veo «No hay transportes disponibles».

### Historia 3 — Validar el contrato de los proveedores de transporte (Prioridad: P1) · HU-47

**Como** Administrador, **quiero** ver los proveedores de transporte con el estado de su contrato, **para** asignar solo proveedores con contratos vigentes.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite asignar solo proveedores con contratos vigentes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/proveedores?tipo=transporte&contrato=vigente|no_vigente` y en la pantalla «Transporte › Validación de contratos», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** proveedores de transporte, **cuando** abro Validación de contratos, **entonces** veo cada proveedor con estado (activo/inactivo), contrato vigente y fecha de vencimiento.
2. **Dado** el listado, **cuando** filtro por contrato inactivo, **entonces** solo veo los proveedores sin contrato vigente, marcados «No disponible para asignaciones».
3. **Dado** un proveedor con contrato inactivo, **cuando** intento asignar uno de sus transportes, **entonces** el sistema muestra el mensaje y no permite la asignación.

### Historia 4 — Actualizar o inactivar un transporte (Prioridad: P2) · HU-48

**Como** Administrador, **quiero** modificar los datos o la disponibilidad de un transporte, o inactivarlo, **para** mantener actualizada la flota disponible.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite mantener actualizada la flota disponible.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PUT /api/v1/transportes/:id`, `DELETE /api/v1/transportes/:id` y en la pantalla «Transporte › Editar», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un transporte, **cuando** cambio su disponibilidad a mantenimiento, **entonces** el sistema lo guarda y lista las programaciones futuras afectadas.
2. **Dado** un transporte con programaciones futuras, **cuando** intento inactivarlo, **entonces** el sistema lo impide (409).
3. **Dado** datos válidos, **cuando** edito la capacidad, **entonces** no puede quedar por debajo de los cupos asignados en programaciones futuras.

### Historia 5 — Programar el transporte de un paquete (Prioridad: P1) · HU-49

**Como** Administrador, **quiero** asignar un transporte a un paquete con fecha y hora de salida, punto de encuentro y regreso, **para** coordinar la logística del viaje y ofrecer el transporte en la reserva.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite coordinar la logística del viaje y ofrecer el transporte en la reserva.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/paquetes/:id/transportes`, `GET /api/v1/paquetes/:id/transportes` y en la pantalla «Paquetes › Detalle › Transporte programado», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** el paquete «Eje Cafetero 4 días» y la buseta TSX123 disponible, **cuando** la programo con salida el 10/01/2027 a las 05:00 desde «Parque de Sabaneta» y regreso el 13/01/2027, **entonces** la programación queda creada y se ofrece al reservar el paquete.
2. **Dado** que la buseta ya está programada en fechas que se cruzan, **cuando** intento programarla, **entonces** el sistema lo rechaza (409).
3. **Dado** una fecha de salida fuera del contrato vigente del proveedor, **cuando** guardo, **entonces** el sistema lo rechaza.

### Casos límite (Edge Cases)

- El contrato del proveedor vence antes de la fecha de una programación: el sistema la marca en riesgo y alerta.
- Un transporte pasa a mantenimiento con programaciones futuras: el sistema lista las afectadas para reasignarlas.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir registrar transportes con proveedor, tipo de vehículo, placa o código, capacidad y disponibilidad. *(RF-TRA-01 · HU-45)*
- **FR-002**: El sistema DEBE validar campos obligatorios y la unicidad de la placa por proveedor. *(RF-TRA-02 · HU-45)*
- **FR-003**: El sistema DEBE permitir registrar transportes solo para proveedores activos con contrato en ejecución. *(RF-TRA-03 · HU-45)*
- **FR-004**: El sistema DEBE listar los transportes con proveedor, tipo, placa, capacidad, disponibilidad y paquetes asignados, con filtros por tipo, disponibilidad, proveedor y paquete. *(RF-TRA-04 · HU-46)*
- **FR-005**: El sistema DEBE mostrar el detalle de un transporte con sus programaciones. *(RF-TRA-05 · HU-46)*
- **FR-006**: El sistema DEBE listar los proveedores de transporte con el estado de su contrato y la fecha de vencimiento, filtrables por estado del contrato. *(RF-TRA-06 · HU-47)*
- **FR-007**: El sistema DEBE indicar que un proveedor sin contrato vigente no está disponible para asignaciones y bloquearlas. *(RF-TRA-07 · HU-47)*
- **FR-008**: El sistema DEBE permitir editar los datos y la disponibilidad de un transporte, sin reducir la capacidad por debajo de los cupos asignados. *(RF-TRA-08 · HU-48)*
- **FR-009**: El sistema DEBE permitir inactivar transportes sin programaciones futuras. *(RF-TRA-09 · HU-48)*
- **FR-010**: El sistema DEBE permitir programar transportes para un paquete con fecha y hora de salida, punto de encuentro, fecha de regreso y cupos. *(RF-TRA-10 · HU-49)*
- **FR-011**: El sistema DEBE impedir programaciones que se crucen para el mismo transporte o que queden fuera del contrato vigente del proveedor. *(RF-TRA-11 · HU-49)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5.

### Entidades clave (Key Entities)

- **Transporte**: Medio de transporte de un proveedor. Atributos: id_transporte, id_proveedor, tipo_vehiculo, placa_o_codigo, capacidad, disponibilidad, estado.
- **ProgramacionTransporte**: Asignación de un transporte a un paquete. Atributos: id_programacion, id_transporte, id_paquete, fecha_hora_salida, punto_encuentro, fecha_hora_regreso, cupos_asignados.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El 100 % de los transportes programados pertenece a proveedores con contrato vigente en la fecha del servicio.
- **SC-002**: El Administrador encuentra un transporte disponible para una fecha en menos de 30 segundos.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 006-proveedores, 007-contratos, 004-paquetes-turisticos.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/transportes` | Registrar un transporte | HU-45 |
| GET | `/api/v1/transportes?page&limit&tipo&disponibilidad&proveedor&paquete` | Consultar transportes | HU-46 |
| GET | `/api/v1/transportes/:id` | Consultar detalle (transportes) | HU-46 |
| GET | `/api/v1/proveedores?tipo=transporte&contrato=vigente|no_vigente` | Validar el contrato de los proveedores de transporte | HU-47 |
| PUT | `/api/v1/transportes/:id` | Actualizar o inactivar un transporte | HU-48 |
| DELETE | `/api/v1/transportes/:id` | (inactivación lógica) | HU-48 |
| POST | `/api/v1/paquetes/:id/transportes` | Programar el transporte de un paquete | HU-49 |
| GET | `/api/v1/paquetes/:id/transportes` | Listar o consultar transportes | HU-49 |

**Pantallas (frontend vanilla):**

- Transporte › Registrar transporte — HU-45
- Transporte (listado); Transporte › Detalle — HU-46
- Transporte › Validación de contratos — HU-47
- Transporte › Editar — HU-48
- Paquetes › Detalle › Transporte programado — HU-49

**Modelo de datos (lógico):**

*Transporte*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_transporte | INT | PK |
| id_proveedor | INT | FK → Proveedor (tipo transporte o aerolínea) |
| tipo_vehiculo | ENUM('bus','buseta','van','automovil','avion','lancha') |  |
| placa_o_codigo | VARCHAR(15) | único por proveedor |
| capacidad | SMALLINT | 1–500 |
| disponibilidad | ENUM('disponible','en_servicio','mantenimiento') |  |
| estado | ENUM('activo','inactivo') |  |

*ProgramacionTransporte*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_programacion | INT | PK |
| id_transporte | INT | FK |
| id_paquete | INT | FK |
| fecha_hora_salida | DATETIME |  |
| punto_encuentro | VARCHAR(150) |  |
| fecha_hora_regreso | DATETIME |  |
| cupos_asignados | SMALLINT | ≤ capacidad |

**Reglas de negocio:**

- **RN-16**: Solo se registran o programan transportes de proveedores activos con contrato en ejecución en la fecha del servicio.
- **RN-17**: Un transporte no puede tener dos programaciones que se crucen en el tiempo, y los cupos asignados no superan su capacidad.

**Validaciones de campos por historia:**

- HU-45: id_proveedor (activo, tipo transporte o aerolínea); tipo_vehiculo; placa_o_codigo (≤15, único por proveedor); capacidad (1–500); disponibilidad (disponible | en_servicio | mantenimiento)

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-45 | RF-TRA-01, RF-TRA-02, RF-TRA-03 | HU_36 |
| 2 | HU-46 | RF-TRA-04, RF-TRA-05 | HU_37 |
| 3 | HU-47 | RF-TRA-06, RF-TRA-07 | HU_38 |
| 4 | HU-48 | RF-TRA-08, RF-TRA-09 | Inferida (ficha) |
| 5 | HU-49 | RF-TRA-10, RF-TRA-11 | Inferida (ficha) |

