# Feature Specification: Contratos con proveedores

**Feature Branch**: `007-contratos`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.7 · **Historias**: HU-41 – HU-44  
**Input**: "Administra los contratos y acuerdos con los proveedores (vigencia, condiciones, tarifas pactadas) y sus otrosíes, para garantizar condiciones favorables de servicio y costos y asignar solo proveedores con contrato vigente. Actores: Administrador."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Registrar un contrato con un proveedor (Prioridad: P1) · HU-41

**Como** Administrador, **quiero** registrar un contrato con proveedor, fechas de inicio y fin y condiciones, **para** formalizar las condiciones de servicio y costos.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite formalizar las condiciones de servicio y costos.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/contratos` y en la pantalla «Contratos › Nuevo contrato», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un proveedor activo sin contrato en ejecución, **cuando** registro un contrato del 01/01/2027 al 31/12/2027 con sus condiciones, **entonces** el sistema lo crea con código único y muestra «Contrato añadido exitosamente».
2. **Dado** una fecha de fin anterior a la de inicio o condiciones vacías, **cuando** guardo, **entonces** el sistema señala el error (422).
3. **Dado** un proveedor que ya tiene un contrato en ejecución que se cruza con esas fechas, **cuando** guardo, **entonces** el sistema lo rechaza (409).
4. **Dado** que adjunto el PDF firmado de hasta 5 MB, **cuando** guardo, **entonces** queda disponible en el detalle del contrato.

### Historia 2 — Consultar contratos (Prioridad: P2) · HU-42

**Como** Administrador, **quiero** ver la lista de contratos con su proveedor, fechas y estado, **para** revisar y gestionar los contratos de proveedores.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite revisar y gestionar los contratos de proveedores.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/contratos?page&limit&proveedor&estado&desde&hasta`, `GET /api/v1/contratos/:id` y en la pantalla «Contratos (listado); Contratos › Detalle», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** contratos registrados, **cuando** abro Contratos, **entonces** veo código, proveedor, fecha de inicio, fecha de fin y estado (en ejecución, finalizado, terminado anticipadamente).
2. **Dado** el listado, **cuando** filtro por proveedor y estado «en ejecución», **entonces** solo veo los que cumplen.
3. **Dado** que no hay contratos en ejecución, **cuando** aplico ese filtro, **entonces** veo «No hay contratos disponibles».

### Historia 3 — Actualizar un contrato o registrar un otrosí (Prioridad: P2) · HU-43

**Como** Administrador, **quiero** modificar un contrato o registrarle un otrosí, **para** mantener las condiciones al día y mejorar la relación con los proveedores.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite mantener las condiciones al día y mejorar la relación con los proveedores.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PUT /api/v1/contratos/:id`, `POST /api/v1/contratos/:id/otrosies` y en la pantalla «Contratos › Detalle › Editar / Registrar otrosí», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un contrato en ejecución, **cuando** registro el otrosí n.º 1 que extiende la fecha de fin al 31/03/2028, **entonces** el sistema lo guarda, actualiza la vigencia y muestra «Otrosí registrado exitosamente».
2. **Dado** un contrato, **cuando** corrijo sus condiciones, **entonces** el sistema guarda los cambios y los registra en la bitácora.
3. **Dado** un contrato finalizado, **cuando** intento registrarle un otrosí, **entonces** el sistema lo rechaza (409).

### Historia 4 — Recibir alertas de vencimiento de contratos (Prioridad: P3) · HU-44

**Como** Administrador, **quiero** recibir un aviso cuando un contrato esté por vencer, **para** renegociar a tiempo y no quedarme sin proveedor.

**Por qué esta prioridad (Why this priority)**: Prioridad Baja en el backlog del proyecto. Aporta valor porque permite renegociar a tiempo y no quedarme sin proveedor.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/contratos/por-vencer?dias=30` y en la pantalla «Tablero › Alertas de contratos», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un contrato que vence en 30 días, **cuando** corre el proceso diario, **entonces** el sistema crea una alerta en el tablero y envía un correo al Administrador.
2. **Dado** un contrato vencido con servicios en paquetes publicados, **cuando** corre el proceso, **entonces** la alerta indica los paquetes afectados.

### Casos límite (Edge Cases)

- Se registra un otrosí que extiende la fecha de fin de un contrato ya finalizado: el sistema lo rechaza; debe registrarse un contrato nuevo.
- El PDF del contrato supera 5 MB: se rechaza con el límite.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir registrar contratos con proveedor, fecha de inicio, fecha de fin, condiciones, valor pactado opcional y documento PDF opcional. *(RF-CON-01 · HU-41)*
- **FR-002**: El sistema DEBE validar campos obligatorios y que la fecha de fin sea posterior a la de inicio. *(RF-CON-02 · HU-41)*
- **FR-003**: El sistema DEBE impedir contratos superpuestos en el tiempo para el mismo proveedor. *(RF-CON-03 · HU-41)*
- **FR-004**: El sistema DEBE listar los contratos con proveedor, fechas y estado calculado, con filtros por proveedor, rango de fechas y estado. *(RF-CON-04 · HU-42)*
- **FR-005**: El sistema DEBE informar cuando no haya contratos que cumplan el filtro. *(RF-CON-05 · HU-42)*
- **FR-006**: El sistema DEBE permitir editar las condiciones de un contrato y registrar otrosíes numerados con fecha, descripción, nueva fecha de fin opcional y documento. *(RF-CON-06 · HU-43)*
- **FR-007**: El sistema DEBE recalcular la vigencia del contrato con el último otrosí. *(RF-CON-07 · HU-43)*
- **FR-008**: El sistema DEBE impedir otrosíes sobre contratos finalizados. *(RF-CON-08 · HU-43)*
- **FR-009**: El sistema DEBE alertar diariamente los contratos que vencen en los próximos 30 días y los vencidos con servicios en uso. *(RF-CON-09 · HU-44)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5.

### Entidades clave (Key Entities)

- **Contrato**: Acuerdo con un proveedor. Atributos: id_contrato, codigo, id_proveedor, fecha_inicio, fecha_fin, condiciones, valor_pactado, documento_url, estado.
- **Otrosi**: Modificación de un contrato. Atributos: id_otrosi, id_contrato, numero, fecha, descripcion, nueva_fecha_fin, documento_url.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El 100 % de los contratos muestra el estado correcto según sus fechas y otrosíes.
- **SC-002**: El Administrador recibe aviso 30 días antes de cada vencimiento.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 006-proveedores.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/contratos` | Registrar un contrato con un proveedor | HU-41 |
| GET | `/api/v1/contratos?page&limit&proveedor&estado&desde&hasta` | Consultar contratos | HU-42 |
| GET | `/api/v1/contratos/:id` | Consultar detalle (contratos) | HU-42 |
| PUT | `/api/v1/contratos/:id` | Actualizar un contrato o registrar un otrosí | HU-43 |
| POST | `/api/v1/contratos/:id/otrosies` | Registrar (otrosies) | HU-43 |
| GET | `/api/v1/contratos/por-vencer?dias=30` | Recibir alertas de vencimiento de contratos | HU-44 |

**Pantallas (frontend vanilla):**

- Contratos › Nuevo contrato — HU-41
- Contratos (listado); Contratos › Detalle — HU-42
- Contratos › Detalle › Editar / Registrar otrosí — HU-43
- Tablero › Alertas de contratos — HU-44

**Modelo de datos (lógico):**

*Contrato*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_contrato | INT | PK |
| codigo | VARCHAR(20) | único |
| id_proveedor | INT | FK |
| fecha_inicio | DATE | obligatorio |
| fecha_fin | DATE | > inicio |
| condiciones | TEXT | obligatorio |
| valor_pactado | DECIMAL(14,2) | opcional |
| documento_url | VARCHAR(255) | PDF opcional |
| estado | ENUM('en_ejecucion','finalizado','terminado_anticipadamente') | calculado por fechas salvo terminación |

*Otrosi*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_otrosi | INT | PK |
| id_contrato | INT | FK |
| numero | TINYINT | consecutivo por contrato |
| fecha | DATE |  |
| descripcion | TEXT | obligatorio |
| nueva_fecha_fin | DATE | opcional |
| documento_url | VARCHAR(255) |  |

**Reglas de negocio:**

- **RN-15**: Un contrato está en ejecución si la fecha actual está entre su inicio y su fin (ajustado por el último otrosí); un proveedor solo puede tener un contrato en ejecución a la vez.

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-41 | RF-CON-01, RF-CON-02, RF-CON-03 | HU_42 |
| 2 | HU-42 | RF-CON-04, RF-CON-05 | HU_43 |
| 3 | HU-43 | RF-CON-06, RF-CON-07, RF-CON-08 | HU_44 |
| 4 | HU-44 | RF-CON-09 | Inferida (ficha) |

