# Feature Specification: Itinerarios

**Feature Branch**: `005-itinerarios`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.5 · **Historias**: HU-29 – HU-35  
**Input**: "Permite crear itinerarios detallados para cada paquete turístico, con tipo, duración, fechas, precio por persona y el programa de actividades por día y hora. Actores: Administrador, Cliente."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Crear un itinerario (Prioridad: P1) · HU-29

**Como** Administrador, **quiero** crear un itinerario para un paquete con nombre, tipo, actividades, duración, fechas y precio por persona, **para** mejorar la planificación y la satisfacción del cliente.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite mejorar la planificación y la satisfacción del cliente.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/paquetes/:id/itinerarios` y en la pantalla «Itinerarios › Nuevo itinerario», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** el paquete «Eje Cafetero 4 días», **cuando** creo el itinerario «Tour del café» de tipo cultural, 4 días, del 10/01/2027 al 13/01/2027, precio por persona $ 1.250.000 y al menos una actividad, **entonces** el sistema lo guarda y muestra «Itinerario creado».
2. **Dado** que la duración es 4 días pero el rango de fechas es de 6, **cuando** guardo, **entonces** el sistema señala la inconsistencia (422).
3. **Dado** que no selecciono ninguna actividad o el precio es negativo, **cuando** guardo, **entonces** el sistema muestra los errores junto a los campos (422).
4. **Dado** fechas fuera del rango del paquete, **cuando** guardo, **entonces** el sistema lo rechaza (422).

### Historia 2 — Listar itinerarios (Prioridad: P2) · HU-30

**Como** Administrador, **quiero** ver la lista de itinerarios con su información principal, **para** administrarlos y realizar acciones.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite administrarlos y realizar acciones.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/itinerarios?page&limit&paquete&estado` y en la pantalla «Itinerarios (listado)», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** itinerarios registrados, **cuando** abro Itinerarios, **entonces** veo nombre, paquete, tipo, actividades, fechas, precio por persona y estado, paginados de 10 en 10, con acciones Ver, Editar y Cambiar estado.
2. **Dado** el listado, **cuando** filtro por paquete, **entonces** solo veo los itinerarios de ese paquete.

### Historia 3 — Buscar itinerarios (Prioridad: P2) · HU-31

**Como** Administrador, **quiero** buscar itinerarios por nombre o destino, **para** consultar rápidamente la información.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite consultar rápidamente la información.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/itinerarios?q` y en la pantalla «Itinerarios (buscador)», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que escribo «café», **cuando** busco, **entonces** veo los itinerarios que coinciden con nombre, precio, destino del paquete, estado y botón Ver detalles.
2. **Dado** que no hay coincidencias, **cuando** busco, **entonces** veo «No se encontraron itinerarios con el criterio ingresado».

### Historia 4 — Editar un itinerario (Prioridad: P2) · HU-32

**Como** Administrador, **quiero** editar los datos de un itinerario, **para** mantener actualizada la planificación.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite mantener actualizada la planificación.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PUT /api/v1/itinerarios/:id` y en la pantalla «Itinerarios › Editar», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un itinerario, **cuando** pulso Editar, **entonces** el formulario se carga con los datos actuales.
2. **Dado** datos válidos, **cuando** guardo, **entonces** el sistema actualiza el itinerario y muestra «Itinerario actualizado correctamente».
3. **Dado** datos inválidos (precio no numérico, fechas incoherentes), **cuando** guardo, **entonces** el sistema muestra los errores y no guarda.
4. **Dado** que pulso Cancelar, **cuando** confirmo, **entonces** vuelvo a la vista anterior sin cambios.

### Historia 5 — Ver el detalle de un itinerario (Prioridad: P2) · HU-33

**Como** Administrador o Cliente, **quiero** ver todos los datos de un itinerario, **para** conocer el programa completo del viaje.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite conocer el programa completo del viaje.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/itinerarios/:id` y en la pantalla «Itinerarios › Detalle; Catálogo › Detalle del paquete (itinerario)», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un itinerario, **cuando** abro su detalle, **entonces** veo nombre, paquete, descripción, tipo, duración, fechas, precio por persona, estado y las actividades agrupadas por día con su horario y lugar.
2. **Dado** que soy Cliente, **cuando** abro el itinerario de un paquete no publicado, **entonces** el sistema responde 404.

### Historia 6 — Cambiar el estado de un itinerario (Prioridad: P2) · HU-34

**Como** Administrador, **quiero** activar o inactivar un itinerario, **para** controlar qué itinerarios están disponibles para los clientes.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite controlar qué itinerarios están disponibles para los clientes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PATCH /api/v1/itinerarios/:id/estado` y en la pantalla «Itinerarios (selector de estado)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un itinerario con actividades para todos sus días, **cuando** lo activo y confirmo, **entonces** queda visible en el detalle del paquete para los clientes.
2. **Dado** un itinerario sin actividades en algún día, **cuando** intento activarlo, **entonces** el sistema lo impide indicando los días vacíos.
3. **Dado** que es el único itinerario activo de un paquete publicado, **cuando** intento inactivarlo, **entonces** el sistema lo advierte y pide confirmación porque el paquete pasará a borrador.

### Historia 7 — Programar las actividades día a día (Prioridad: P1) · HU-35

**Como** Administrador, **quiero** programar las actividades de cada día del itinerario con hora de inicio, hora de fin y lugar, **para** entregar al cliente un itinerario detallado con horarios.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite entregar al cliente un itinerario detallado con horarios.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/itinerarios/:id/actividades`, `PUT /api/v1/actividades-itinerario/:id`, `DELETE /api/v1/actividades-itinerario/:id` y en la pantalla «Itinerarios › Detalle › Programación por días», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** el itinerario «Tour del café» de 4 días, **cuando** agrego en el día 2 «Visita guiada a finca cafetera» de 09:00 a 12:00 en Salento, **entonces** la actividad queda programada y aparece en el detalle.
2. **Dado** una actividad de 09:00 a 12:00 en el día 2, **cuando** agrego otra de 11:00 a 13:00 el mismo día, **entonces** el sistema la rechaza por superposición (409).
3. **Dado** que indico el día 6 en un itinerario de 4 días, **cuando** guardo, **entonces** el sistema lo rechaza (422).
4. **Dado** una actividad programada, **cuando** la edito o la elimino, **entonces** el detalle se actualiza.

### Casos límite (Edge Cases)

- Se cambian las fechas del paquete: los itinerarios fuera del nuevo rango quedan marcados para revisión.
- Un itinerario sin actividades: puede guardarse en borrador pero no activarse.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir crear itinerarios asociados a un paquete con nombre (≤100, sin HTML), descripción (≤500), tipo, actividades (mínimo una), duración (1–30 días), fechas, precio por persona y estado. *(RF-ITI-01 · HU-29)*
- **FR-002**: El sistema DEBE validar que la duración coincida con el rango de fechas y que este quede dentro de las fechas del paquete. *(RF-ITI-02 · HU-29)*
- **FR-003**: El sistema DEBE mostrar confirmación al guardar y llevar al listado o a la edición del itinerario. *(RF-ITI-03 · HU-29)*
- **FR-004**: El sistema DEBE listar los itinerarios con nombre, paquete, tipo, actividades, fechas, precio por persona y estado, paginados y filtrables por paquete y estado. *(RF-ITI-04 · HU-30)*
- **FR-005**: El sistema DEBE buscar itinerarios por palabras clave en nombre y destino del paquete y mostrar un mensaje cuando no haya resultados. *(RF-ITI-05 · HU-31)*
- **FR-006**: El sistema DEBE permitir editar un itinerario con el formulario precargado y las validaciones de la creación. *(RF-ITI-06 · HU-32)*
- **FR-007**: El sistema DEBE permitir cancelar la edición sin guardar. *(RF-ITI-07 · HU-32)*
- **FR-008**: El sistema DEBE mostrar el detalle del itinerario con las actividades agrupadas por día, horario y lugar. *(RF-ITI-08 · HU-33)*
- **FR-009**: El sistema DEBE mostrar a los clientes solo itinerarios activos de paquetes publicados. *(RF-ITI-09 · HU-33)*
- **FR-010**: El sistema DEBE permitir cambiar el estado de un itinerario con confirmación y reflejarlo de inmediato en listados y catálogo. *(RF-ITI-10 · HU-34)*
- **FR-011**: El sistema DEBE exigir actividades en todos los días para activar un itinerario. *(RF-ITI-11 · HU-34)*
- **FR-012**: El sistema DEBE permitir registrar, editar y eliminar actividades del itinerario con día, hora de inicio, hora de fin, actividad, lugar y servicio de proveedor opcional. *(RF-ITI-12 · HU-35)*
- **FR-013**: El sistema DEBE impedir actividades superpuestas en el mismo día y días fuera de la duración del itinerario. *(RF-ITI-13 · HU-35)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5.

### Entidades clave (Key Entities)

- **Itinerario**: Programa de viaje de un paquete. Atributos: id_itinerario, id_paquete, nombre, descripcion, tipo, duracion_dias, fecha_inicio, fecha_fin, precio_persona, estado.
- **ActividadItinerario**: Actividad programada. Atributos: id_actividad_itinerario, id_itinerario, dia, hora_inicio, hora_fin, actividad, lugar, id_servicio_proveedor.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El cliente ve el itinerario día a día de cualquier paquete publicado.
- **SC-002**: El 100 % de los itinerarios activos tiene al menos una actividad por día.

## Supuestos (Assumptions)

- El catálogo inicial de tipos de itinerario y de actividades lo define la agencia (TBD-05).
- Se implementa después de (o junto con) las specs: 004-paquetes-turisticos.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/paquetes/:id/itinerarios` | Crear un itinerario | HU-29 |
| GET | `/api/v1/itinerarios?page&limit&paquete&estado` | Listar itinerarios | HU-30 |
| GET | `/api/v1/itinerarios?q` | Buscar itinerarios | HU-31 |
| PUT | `/api/v1/itinerarios/:id` | Editar un itinerario | HU-32 |
| GET | `/api/v1/itinerarios/:id` | Ver el detalle de un itinerario | HU-33 |
| PATCH | `/api/v1/itinerarios/:id/estado` | Cambiar el estado de un itinerario | HU-34 |
| POST | `/api/v1/itinerarios/:id/actividades` | Programar las actividades día a día | HU-35 |
| PUT | `/api/v1/actividades-itinerario/:id` | Actualizar (actividades itinerario) | HU-35 |
| DELETE | `/api/v1/actividades-itinerario/:id` | Inactivar (eliminación lógica) | HU-35 |

**Pantallas (frontend vanilla):**

- Itinerarios › Nuevo itinerario — HU-29
- Itinerarios (listado) — HU-30
- Itinerarios (buscador) — HU-31
- Itinerarios › Editar — HU-32
- Itinerarios › Detalle; Catálogo › Detalle del paquete (itinerario) — HU-33
- Itinerarios (selector de estado) — HU-34
- Itinerarios › Detalle › Programación por días — HU-35

**Modelo de datos (lógico):**

*Itinerario*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_itinerario | INT | PK |
| id_paquete | INT | FK → PaqueteTuristico |
| nombre | VARCHAR(100) | obligatorio, sin HTML |
| descripcion | TEXT | máx. 500 |
| tipo | ENUM('familiar','aventura','romantico','cultural') |  |
| duracion_dias | TINYINT | 1–30 |
| fecha_inicio | DATE |  |
| fecha_fin | DATE | ≥ inicio |
| precio_persona | DECIMAL(12,2) | > 0 |
| estado | ENUM('borrador','activo','inactivo') |  |

*ActividadItinerario*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_actividad_itinerario | INT | PK |
| id_itinerario | INT | FK |
| dia | TINYINT | 1..duracion_dias |
| hora_inicio | TIME |  |
| hora_fin | TIME | > hora_inicio |
| actividad | VARCHAR(100) | del catálogo de actividades |
| lugar | VARCHAR(120) |  |
| id_servicio_proveedor | INT | FK, opcional |

**Reglas de negocio:**

- **RN-11**: La duración en días debe coincidir con el rango de fechas del itinerario, y las fechas deben estar dentro de las del paquete.
- **RN-12**: Las actividades de un mismo día no pueden superponerse en horario.

**Validaciones de campos por historia:**

- HU-29: id_paquete (existente); nombre (3–100); descripcion (≤500); tipo (familiar | aventura | romántico | cultural); actividades (≥1); duracion_dias (1–30); fechas (fin ≥ inicio, dentro del paquete); precio_persona (> 0); estado (borrador | activo | inactivo)

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-29 | RF-ITI-01, RF-ITI-02, RF-ITI-03 | HU_30 |
| 2 | HU-30 | RF-ITI-04 | HU_31 |
| 3 | HU-31 | RF-ITI-05 | HU_32 |
| 4 | HU-32 | RF-ITI-06, RF-ITI-07 | HU_33 |
| 5 | HU-33 | RF-ITI-08, RF-ITI-09 | HU_34 |
| 6 | HU-34 | RF-ITI-10, RF-ITI-11 | HU_35 |
| 7 | HU-35 | RF-ITI-12, RF-ITI-13 | Inferida (ficha) |

