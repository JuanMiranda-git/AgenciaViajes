# Feature Specification: Paquetes turísticos

**Feature Branch**: `004-paquetes-turisticos`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.4 · **Historias**: HU-21 – HU-28  
**Input**: "Permite diseñar y personalizar paquetes turísticos con sus servicios (transporte, alojamiento, actividades, traslados), precio por persona, fechas y capacidad, y publicarlos en el catálogo que ven los clientes. Actores: Administrador, Cliente, Visitante."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Crear un paquete turístico (Prioridad: P1) · HU-21

**Como** Administrador, **quiero** crear un paquete con nombre, descripción, destino, servicios incluidos, precio, fechas y capacidad, **para** adaptar la oferta a las necesidades de los clientes.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite adaptar la oferta a las necesidades de los clientes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/paquetes` y en la pantalla «Paquetes › Nuevo paquete», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que ingreso «Paquete Premium Caribe 7 días», descripción, destino Cartagena, servicios vuelo y hotel, precio base $ 2.999.000, fechas 01/12/2026 a 08/12/2026 y capacidad 50, **cuando** guardo, **entonces** el sistema crea el paquete en borrador, muestra «Paquete creado» y me lleva a su vista de edición.
2. **Dado** que ingreso un precio negativo o una fecha fin anterior a la de inicio, **cuando** guardo, **entonces** el sistema muestra el error junto al campo (422).
3. **Dado** que el nombre contiene etiquetas HTML o supera 100 caracteres, **cuando** guardo, **entonces** el sistema lo rechaza (422).
4. **Dado** que ya existe un paquete con ese nombre, **cuando** guardo, **entonces** el sistema responde 409.

### Historia 2 — Listar paquetes turísticos (Prioridad: P1) · HU-22

**Como** Administrador, **quiero** ver la lista de paquetes con su información principal, **para** administrarlos y realizar acciones sobre ellos.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite administrarlos y realizar acciones sobre ellos.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/paquetes?page&limit&estado` y en la pantalla «Paquetes (listado)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** paquetes registrados, **cuando** abro Paquetes, **entonces** veo nombre, descripción breve, precio, estado, cupos disponibles y fecha de modificación, paginados de 10 en 10.
2. **Dado** cada fila, **cuando** la reviso, **entonces** tiene acciones Ver detalle, Editar y Cambiar estado.
3. **Dado** más de 10 paquetes, **cuando** avanzo de página, **entonces** el sistema muestra los siguientes conservando los filtros.

### Historia 3 — Buscar paquetes turísticos (Prioridad: P2) · HU-23

**Como** Administrador, **quiero** buscar paquetes por palabras clave de nombre, destino o descripción, **para** encontrar rápidamente la información que necesito.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite encontrar rápidamente la información que necesito.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/paquetes?q` y en la pantalla «Paquetes (buscador)», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que escribo «Caribe», **cuando** busco, **entonces** veo los paquetes cuyo nombre, destino o descripción contienen la palabra, con nombre, precio, destino, estado y botón Ver detalles.
2. **Dado** que no hay coincidencias, **cuando** busco, **entonces** el sistema muestra «No se encontraron paquetes con el criterio de búsqueda ingresado».

### Historia 4 — Editar un paquete turístico (Prioridad: P1) · HU-24

**Como** Administrador, **quiero** editar los datos de un paquete existente, **para** mantener actualizada la oferta.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite mantener actualizada la oferta.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/paquetes/:id`, `PUT /api/v1/paquetes/:id` y en la pantalla «Paquetes › Editar», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un paquete, **cuando** pulso Editar, **entonces** el formulario se carga con la información actual.
2. **Dado** que cambio el precio y guardo con datos válidos, **entonces** el sistema actualiza el paquete, muestra «Paquete actualizado correctamente» y me lleva al detalle.
3. **Dado** que reduzco la capacidad por debajo de los cupos ya reservados, **cuando** guardo, **entonces** el sistema lo rechaza indicando los cupos comprometidos (409).
4. **Dado** que pulso Cancelar, **cuando** confirmo salir, **entonces** vuelvo a la vista anterior sin cambios.

### Historia 5 — Ver el detalle de un paquete (Prioridad: P2) · HU-25

**Como** Administrador, **quiero** ver todos los datos de un paquete, **para** revisar su composición antes de venderlo o modificarlo.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite revisar su composición antes de venderlo o modificarlo.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/paquetes/:id` y en la pantalla «Paquetes › Detalle», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un paquete, **cuando** abro su detalle, **entonces** veo nombre, descripción, precio desglosado (base y servicios), servicios incluidos con su proveedor, fechas, capacidad, cupos disponibles, itinerario y estado.
2. **Dado** un id inexistente, **cuando** abro el detalle, **entonces** el sistema responde «Paquete no encontrado» (404).

### Historia 6 — Cambiar el estado de un paquete (Prioridad: P1) · HU-26

**Como** Administrador, **quiero** cambiar el estado de un paquete entre borrador, publicado e inactivo, **para** controlar qué paquetes ven y pueden reservar los clientes.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite controlar qué paquetes ven y pueden reservar los clientes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PATCH /api/v1/paquetes/:id/estado` y en la pantalla «Paquetes (selector de estado)», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un paquete en borrador con servicios e itinerario, **cuando** lo publico y confirmo «¿Está seguro de cambiar el estado a Publicado?», **entonces** aparece en el catálogo de clientes inmediatamente.
2. **Dado** un paquete sin servicios o sin itinerario activo, **cuando** intento publicarlo, **entonces** el sistema lo impide indicando lo que falta (409).
3. **Dado** un paquete con reservas confirmadas futuras, **cuando** intento inactivarlo, **entonces** el sistema lo impide (409).
4. **Dado** un paquete inactivo, **cuando** un cliente lo busca, **entonces** no aparece en el catálogo ni puede reservarse.

### Historia 7 — Asociar servicios de proveedores al paquete (Prioridad: P1) · HU-27

**Como** Administrador, **quiero** asociar al paquete los servicios concretos de los proveedores (hotel, vuelo, actividad, traslado, seguro, alimentación) con su precio, **para** ofrecer paquetes que integren transporte, alojamiento y actividades personalizadas.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite ofrecer paquetes que integren transporte, alojamiento y actividades personalizadas.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/paquetes/:id/servicios`, `DELETE /api/v1/paquetes/:id/servicios/:idServicio` y en la pantalla «Paquetes › Editar › Servicios incluidos», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un paquete en borrador, **cuando** agrego el servicio «Hotel Las Américas — habitación doble» del proveedor Hotel Las Américas con precio incluido $ 1.200.000, **entonces** queda asociado y el precio desglosado del paquete se actualiza.
2. **Dado** un proveedor sin contrato vigente en las fechas del paquete, **cuando** intento asociar uno de sus servicios, **entonces** el sistema lo impide con «El proveedor no tiene contrato vigente para esas fechas» (409).
3. **Dado** un servicio asociado, **cuando** lo retiro y confirmo, **entonces** deja de figurar en el paquete; si el paquete está publicado y queda sin servicios, el sistema lo impide.

### Historia 8 — Consultar el catálogo de paquetes (Prioridad: P1) · HU-28

**Como** Cliente o Visitante, **quiero** explorar los paquetes publicados filtrando por destino, tipo y precio, **para** elegir el viaje que quiero reservar.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite elegir el viaje que quiero reservar.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax`, `GET /api/v1/catalogo/paquetes/:id` y en la pantalla «Catálogo (público); Catálogo › Detalle del paquete», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** paquetes publicados vigentes, **cuando** abro el catálogo, **entonces** veo tarjetas con nombre, destino, fechas, precio por persona y cupos disponibles.
2. **Dado** el catálogo, **cuando** filtro por destino nacional y precio máximo $ 3.000.000, **entonces** solo veo los paquetes que cumplen los filtros.
3. **Dado** un paquete sin cupos, **cuando** aparece en el catálogo, **entonces** se muestra como «Agotado» y no permite reservar.
4. **Dado** un paquete del catálogo, **cuando** abro su detalle, **entonces** veo descripción, servicios incluidos, itinerario día a día y políticas aplicables.

### Casos límite (Edge Cases)

- Se reduce la capacidad de un paquete por debajo de los cupos ya reservados: el sistema lo impide.
- Un paquete cuya fecha de fin ya pasó: deja de mostrarse en el catálogo aunque esté publicado.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir crear paquetes con nombre (≤100, sin HTML), descripción (≤500), destino principal, tipo de destino, servicios incluidos, precio base por persona, rango de fechas y capacidad máxima. *(RF-PAQ-01 · HU-21)*
- **FR-002**: El sistema DEBE validar que el precio sea positivo con dos decimales, que la fecha fin sea igual o posterior a la de inicio y que la capacidad esté entre 1 y 9999. *(RF-PAQ-02 · HU-21)*
- **FR-003**: El sistema DEBE crear el paquete en estado borrador y rechazar nombres duplicados. *(RF-PAQ-03 · HU-21)*
- **FR-004**: El sistema DEBE listar los paquetes con nombre, descripción breve, precio, estado, cupos disponibles y fecha de modificación, paginados de 10 en 10. *(RF-PAQ-04 · HU-22)*
- **FR-005**: El sistema DEBE ofrecer en cada paquete las acciones ver detalle, editar y cambiar estado. *(RF-PAQ-05 · HU-22)*
- **FR-006**: El sistema DEBE buscar paquetes por palabras clave en nombre, destino y descripción, sin distinguir mayúsculas ni tildes. *(RF-PAQ-06 · HU-23)*
- **FR-007**: El sistema DEBE mostrar un mensaje claro cuando la búsqueda no tenga resultados. *(RF-PAQ-07 · HU-23)*
- **FR-008**: El sistema DEBE permitir editar todos los datos de un paquete con el formulario precargado y las mismas validaciones de la creación. *(RF-PAQ-08 · HU-24)*
- **FR-009**: El sistema DEBE impedir reducir la capacidad por debajo de los cupos reservados. *(RF-PAQ-09 · HU-24)*
- **FR-010**: El sistema DEBE permitir cancelar la edición sin guardar cambios. *(RF-PAQ-10 · HU-24)*
- **FR-011**: El sistema DEBE aplicar el nuevo precio solo a las reservas creadas después del cambio. *(RF-PAQ-11 · HU-24)*
- **FR-012**: El sistema DEBE mostrar el detalle del paquete con precio desglosado, servicios incluidos y su proveedor, fechas, capacidad, cupos disponibles, itinerario y estado. *(RF-PAQ-12 · HU-25)*
- **FR-013**: El sistema DEBE permitir cambiar el estado de un paquete desde el listado o el detalle, con confirmación y mensaje de resultado. *(RF-PAQ-13 · HU-26)*
- **FR-014**: El sistema DEBE exigir al menos un servicio incluido y un itinerario activo para publicar un paquete. *(RF-PAQ-14 · HU-26)*
- **FR-015**: El sistema DEBE impedir inactivar paquetes con reservas confirmadas futuras. *(RF-PAQ-15 · HU-26)*
- **FR-016**: El sistema DEBE reflejar el cambio de estado inmediatamente en el listado, en las búsquedas y en el catálogo. *(RF-PAQ-16 · HU-26)*
- **FR-017**: El sistema DEBE permitir asociar a un paquete servicios de proveedores con tipo, descripción y precio incluido. *(RF-PAQ-17 · HU-27)*
- **FR-018**: El sistema DEBE permitir asociar solo servicios de proveedores activos con contrato vigente en las fechas del paquete. *(RF-PAQ-18 · HU-27)*
- **FR-019**: El sistema DEBE permitir retirar servicios del paquete manteniendo al menos uno en los paquetes publicados. *(RF-PAQ-19 · HU-27)*
- **FR-020**: El sistema DEBE mostrar públicamente los paquetes publicados vigentes con nombre, destino, fechas, precio por persona y cupos disponibles. *(RF-PAQ-20 · HU-28)*
- **FR-021**: El sistema DEBE permitir filtrar el catálogo por destino, tipo de destino, rango de fechas y precio máximo. *(RF-PAQ-21 · HU-28)*
- **FR-022**: El sistema DEBE marcar como agotados los paquetes sin cupos e impedir su reserva. *(RF-PAQ-22 · HU-28)*
- **FR-023**: El sistema DEBE mostrar en el detalle público los servicios incluidos, el itinerario y las políticas. *(RF-PAQ-23 · HU-28)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-REN-01**: La búsqueda en el catálogo de paquetes y los listados paginados deben responder en 1 s o menos (p95) con 5 000 paquetes y 50 000 reservas almacenadas (valor de referencia, TBD-06).
- **RNF-SAF-01**: El sistema no debe permitir sobreventa: confirmar una reserva que supere los cupos disponibles del paquete o del transporte debe rechazarse, porque un viajero sin cupo queda varado en destino.
- **RNF-SEG-06**: Toda entrada debe validarse en el servidor, las consultas SQL deben ser parametrizadas y los campos de texto no deben aceptar etiquetas HTML.

### Entidades clave (Key Entities)

- **PaqueteTuristico**: Producto turístico. Atributos: id_paquete, nombre, descripcion, destino_principal, tipo_destino, precio_base, fecha_inicio, fecha_fin, capacidad_maxima, estado, created_at, updated_at.
- **ServicioPaquete**: Servicio incluido en un paquete. Atributos: id_servicio_paquete, id_paquete, tipo, id_servicio_proveedor, descripcion, precio_incluido.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El Administrador crea y publica un paquete completo (datos, servicios e itinerario) en menos de 10 minutos.
- **SC-002**: El 0 % de los paquetes inactivos o en borrador aparece en el catálogo de clientes.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 001-roles-permisos.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/paquetes` | Crear un paquete turístico | HU-21 |
| GET | `/api/v1/paquetes?page&limit&estado` | Listar paquetes turísticos | HU-22 |
| GET | `/api/v1/paquetes?q` | Buscar paquetes turísticos | HU-23 |
| GET | `/api/v1/paquetes/:id` | Editar un paquete turístico | HU-24, HU-25 |
| PUT | `/api/v1/paquetes/:id` | Actualizar (paquetes) | HU-24 |
| PATCH | `/api/v1/paquetes/:id/estado` | Cambiar el estado de un paquete | HU-26 |
| POST | `/api/v1/paquetes/:id/servicios` | Asociar servicios de proveedores al paquete | HU-27 |
| DELETE | `/api/v1/paquetes/:id/servicios/:idServicio` | Inactivar (eliminación lógica) | HU-27 |
| GET | `/api/v1/catalogo/paquetes?destino&tipo&desde&hasta&precioMax` | Consultar el catálogo de paquetes | HU-28 |
| GET | `/api/v1/catalogo/paquetes/:id` | Consultar detalle (paquetes) | HU-28 |

**Pantallas (frontend vanilla):**

- Paquetes › Nuevo paquete — HU-21
- Paquetes (listado) — HU-22
- Paquetes (buscador) — HU-23
- Paquetes › Editar — HU-24
- Paquetes › Detalle — HU-25
- Paquetes (selector de estado) — HU-26
- Paquetes › Editar › Servicios incluidos — HU-27
- Catálogo (público); Catálogo › Detalle del paquete — HU-28

**Modelo de datos (lógico):**

*PaqueteTuristico*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_paquete | INT | PK |
| nombre | VARCHAR(100) | obligatorio, único, sin HTML |
| descripcion | TEXT | obligatorio, máx. 500 |
| destino_principal | VARCHAR(80) | obligatorio |
| tipo_destino | ENUM('nacional','internacional') |  |
| precio_base | DECIMAL(12,2) | > 0, por persona |
| fecha_inicio | DATE | obligatorio |
| fecha_fin | DATE | ≥ fecha_inicio |
| capacidad_maxima | SMALLINT | 1–9999 |
| estado | ENUM('borrador','publicado','inactivo') | por defecto 'borrador' |
| created_at | DATETIME |  |
| updated_at | DATETIME |  |

*ServicioPaquete*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_servicio_paquete | INT | PK |
| id_paquete | INT | FK |
| tipo | ENUM('vuelo','hotel','actividad','traslado','seguro','alimentacion') |  |
| id_servicio_proveedor | INT | FK → ServicioProveedor, opcional |
| descripcion | VARCHAR(200) |  |
| precio_incluido | DECIMAL(12,2) | ≥ 0 |

**Reglas de negocio:**

- **RN-08**: Solo los paquetes publicados con fechas vigentes y cupos disponibles aparecen en el catálogo de clientes.
- **RN-09**: Un paquete no puede publicarse sin al menos un servicio incluido y un itinerario activo.
- **RN-10**: No se puede inactivar un paquete con reservas confirmadas futuras; se debe cancelar o reubicar primero.

**Validaciones de campos por historia:**

- HU-21: nombre (3–100, sin HTML, único); descripcion (10–500); destino_principal (≤80); tipo_destino (nacional | internacional); servicios (≥1 de: vuelo, hotel, actividad, traslado, seguro, alimentación); precio_base (> 0, 2 decimales); fecha_inicio/fecha_fin (AAAA-MM-DD, fin ≥ inicio, inicio ≥ hoy); capacidad_maxima (1–9999)

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-21 | RF-PAQ-01, RF-PAQ-02, RF-PAQ-03 | HU_24 |
| 2 | HU-22 | RF-PAQ-04, RF-PAQ-05 | HU_25 |
| 3 | HU-23 | RF-PAQ-06, RF-PAQ-07 | HU_26 |
| 4 | HU-24 | RF-PAQ-08, RF-PAQ-09, RF-PAQ-10, RF-PAQ-11 | HU_27 |
| 5 | HU-25 | RF-PAQ-12 | HU_28 |
| 6 | HU-26 | RF-PAQ-13, RF-PAQ-14, RF-PAQ-15, RF-PAQ-16 | HU_29 |
| 7 | HU-27 | RF-PAQ-17, RF-PAQ-18, RF-PAQ-19 | Inferida (ficha) |
| 8 | HU-28 | RF-PAQ-20, RF-PAQ-21, RF-PAQ-22, RF-PAQ-23 | Inferida (ficha) |

