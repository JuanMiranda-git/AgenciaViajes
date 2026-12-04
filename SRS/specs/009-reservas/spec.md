# Feature Specification: Reservas

**Feature Branch**: `009-reservas`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.9 · **Historias**: HU-50 – HU-54  
**Input**: "Permite a los clientes reservar paquetes con su transporte y pasajeros en un flujo unificado, y al personal supervisar, modificar y cancelar reservas desde un panel centralizado, evitando sobreventa. Actores: Cliente, Administrador."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Reservar un paquete con su transporte (Prioridad: P1) · HU-50

**Como** Cliente, **quiero** reservar un paquete y su transporte en un solo formulario, agregando los pasajeros, **para** planificar mi viaje completo en un solo lugar, ahorrando tiempo.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite planificar mi viaje completo en un solo lugar, ahorrando tiempo.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/reservas`, `GET /api/v1/catalogo/paquetes/:id/disponibilidad` y en la pantalla «Portal del cliente › Reservar (asistente de 4 pasos)», con los datos semilla, verificando los escenarios 1 a 5.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que inicié sesión y elegí el paquete «Eje Cafetero 4 días», **cuando** selecciono el transporte programado compatible con sus fechas, agrego 2 pasajeros con datos completos (yo marcado como principal, con mis datos autocompletados) y confirmo el resumen, **entonces** el sistema crea la reserva pendiente con código, valor total calculado y descuenta los cupos.
2. **Dado** que el paquete tiene 1 cupo disponible, **cuando** intento reservar para 2 pasajeros, **entonces** el sistema lo rechaza con «Cupos insuficientes: quedan 1» (409).
3. **Dado** que un pasajero tiene datos incompletos o selecciono un transporte con fechas incompatibles, **cuando** intento avanzar, **entonces** el sistema señala el error y el botón «Confirmar y pagar» permanece desactivado.
4. **Dado** el paso de resumen, **cuando** lo reviso, **entonces** veo los pasajeros, el paquete, el transporte, el valor total y las políticas de cancelación, con opción de editar cualquier sección.
5. **Dado** la reserva creada, **cuando** termina el proceso, **entonces** recibo el comprobante con los datos de todos los pasajeros y la confirmación por correo.

### Historia 2 — Supervisar las reservas en un panel (Prioridad: P1) · HU-51

**Como** Administrador, **quiero** ver todas las reservas en un panel con filtros y alertas, **para** garantizar la operación y dar soporte inmediato a los clientes.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite garantizar la operación y dar soporte inmediato a los clientes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/reservas?page&limit&desde&hasta&estado&destino&proveedor&cliente`, `GET /api/v1/reservas/:id`, `POST /api/v1/reservas/:id/voucher/envio` y en la pantalla «Reservas › Panel; Reservas › Detalle», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** reservas registradas, **cuando** abro el panel, **entonces** veo código, cliente, paquete, fechas de viaje, pasajeros, valor, estado y alertas visuales: documentación incompleta (rojo), pago pendiente (amarillo) y cambios recientes (azul).
2. **Dado** el panel, **cuando** filtro por fechas de viaje, estado, destino, proveedor o cliente (nombre, correo o id), **entonces** solo veo las reservas que cumplen.
3. **Dado** una reserva, **cuando** pulso «Contactar cliente», **entonces** se abre WhatsApp Web o el correo con los datos de la reserva precargados.
4. **Dado** una reserva, **cuando** abro su detalle, **entonces** veo el voucher para reenviar, las políticas de cancelación aplicables y el historial de interacciones del cliente.

### Historia 3 — Confirmar, modificar o cancelar una reserva (Prioridad: P1) · HU-52

**Como** Administrador, **quiero** confirmar, editar, reasignar proveedor o cancelar una reserva desde el panel, **para** resolver cambios de los clientes sin perder información.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite resolver cambios de los clientes sin perder información.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PATCH /api/v1/reservas/:id/confirmacion`, `PUT /api/v1/reservas/:id`, `PATCH /api/v1/reservas/:id/cancelacion` y en la pantalla «Reservas › Detalle (Confirmar, Editar, Reasignar, Cancelar)», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** una reserva pendiente con cupos validados con los proveedores, **cuando** la confirmo, **entonces** pasa a confirmada y el cliente recibe la confirmación con el voucher.
2. **Dado** una reserva confirmada, **cuando** cambio las fechas a otro transporte programado o agrego un pasajero, **entonces** el sistema valida cupos, recalcula el valor y registra el cambio como reciente.
3. **Dado** que el cambio supera los cupos disponibles o deja fechas incoherentes, **cuando** guardo, **entonces** el sistema lo bloquea con el motivo (409).
4. **Dado** una reserva, **cuando** la cancelo con motivo y marco «Notificar al cliente», **entonces** pasa a cancelada, libera los cupos y el cliente recibe la notificación.

### Historia 4 — Consultar mis reservas y generar el informe de viaje (Prioridad: P2) · HU-53

**Como** Cliente, **quiero** ver mis reservas y generar un informe PDF de cada viaje, **para** tener a la mano toda la información y documentación de mis viajes.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite tener a la mano toda la información y documentación de mis viajes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/clientes/me/reservas`, `GET /api/v1/reservas/:id/informe.pdf` y en la pantalla «Portal del cliente › Mis reservas; Mis reservas › Detalle», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que tengo reservas, **cuando** abro Mis reservas, **entonces** veo las activas e históricas con código, paquete, fechas, estado y el botón «Generar informe» con ícono de PDF.
2. **Dado** una reserva confirmada, **cuando** genero el informe, **entonces** descargo un PDF con encabezado (nombre, número de reserva, fecha de emisión), viaje (fechas, destinos, itinerario diario), transporte (tipo, horarios, punto de encuentro), alojamiento (hotel, dirección, teléfono, check-in/out, políticas) y documentación requerida con enlaces oficiales.
3. **Dado** una reserva de otro cliente, **cuando** intento generar su informe, **entonces** el sistema responde 403.

### Historia 5 — Cancelar mi reserva (Prioridad: P2) · HU-54

**Como** Cliente, **quiero** cancelar una reserva antes del viaje, **para** liberar mi cupo cuando no pueda viajar.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite liberar mi cupo cuando no pueda viajar.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PATCH /api/v1/reservas/:id/cancelacion` y en la pantalla «Portal del cliente › Mis reservas › Cancelar», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** una reserva pendiente o confirmada cuyo viaje no ha iniciado, **cuando** la cancelo indicando el motivo, **entonces** pasa a cancelada, se liberan los cupos y veo la política aplicada (reembolso o penalidad según TBD-04).
2. **Dado** que el viaje ya inició o la reserva está finalizada, **cuando** intento cancelarla, **entonces** el sistema lo impide (409).
3. **Dado** la cancelación, **cuando** se registra, **entonces** el personal la ve marcada como cambio reciente en el panel.

### Casos límite (Edge Cases)

- Dos clientes reservan los últimos cupos al mismo tiempo: la segunda transacción recibe 409 «Cupos insuficientes».
- El cliente abandona el formulario en el paso 3: los datos se conservan en el navegador durante 30 minutos.
- Una reserva pendiente sin venta registrada en 48 horas: el sistema la marca para seguimiento en el panel (no la cancela sola).

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir al Cliente reservar un paquete publicado en un formulario de pasos (paquete, transporte, pasajeros, resumen) con mínimo un pasajero y máximo los cupos disponibles. *(RF-RES-01 · HU-50)*
- **FR-002**: El sistema DEBE autocompletar los datos del cliente como pasajero principal, permitiendo editarlos. *(RF-RES-02 · HU-50)*
- **FR-003**: El sistema DEBE validar datos completos de todos los pasajeros y la compatibilidad de fechas del transporte con el paquete. *(RF-RES-03 · HU-50)*
- **FR-004**: El sistema DEBE calcular el valor total en el servidor y descontar cupos del paquete y del transporte en la misma transacción, rechazando la reserva si no hay cupos. *(RF-RES-04 · HU-50)*
- **FR-005**: El sistema DEBE mostrar un resumen con pasajeros, servicios, valor y políticas antes de confirmar, y emitir el comprobante de la reserva. *(RF-RES-05 · HU-50)*
- **FR-006**: El sistema DEBE mostrar un panel de reservas con filtros por fechas de viaje, estado, destino, proveedor y cliente. *(RF-RES-06 · HU-51)*
- **FR-007**: El sistema DEBE señalar visualmente las reservas con documentación incompleta, pago pendiente y cambios recientes. *(RF-RES-07 · HU-51)*
- **FR-008**: El sistema DEBE ofrecer desde cada reserva el contacto con el cliente por WhatsApp o correo con datos precargados y el reenvío del voucher. *(RF-RES-08 · HU-51)*
- **FR-009**: El sistema DEBE permitir confirmar reservas pendientes y notificar al cliente con el voucher. *(RF-RES-09 · HU-52)*
- **FR-010**: El sistema DEBE permitir editar fechas, pasajeros y servicios adicionales y reasignar proveedor de una reserva, revalidando cupos y recalculando el valor. *(RF-RES-10 · HU-52)*
- **FR-011**: El sistema DEBE impedir cambios que generen sobreventa o fechas incoherentes. *(RF-RES-11 · HU-52)*
- **FR-012**: El sistema DEBE permitir cancelar reservas con motivo, liberar los cupos y notificar al cliente opcionalmente. *(RF-RES-12 · HU-52)*
- **FR-013**: El sistema DEBE listar al Cliente sus reservas activas e históricas con acceso al detalle. *(RF-RES-13 · HU-53)*
- **FR-014**: El sistema DEBE generar el informe PDF de una reserva con encabezado, viaje, itinerario diario, transporte, alojamiento y documentación requerida. *(RF-RES-14 · HU-53)*
- **FR-015**: El sistema DEBE restringir la consulta y el informe a las reservas del propio cliente. *(RF-RES-15 · HU-53)*
- **FR-016**: El sistema DEBE permitir al Cliente cancelar sus reservas pendientes o confirmadas antes de la fecha de viaje, con motivo, liberando cupos. *(RF-RES-16 · HU-54)*
- **FR-017**: El sistema DEBE mostrar la política de cancelación aplicada y marcar la cancelación en el panel del personal. *(RF-RES-17 · HU-54)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-REN-02**: La confirmación de una reserva (validación de cupos y registro) debe responder en 2 s o menos (p95) con 50 usuarios concurrentes.
- **RNF-SAF-01**: El sistema no debe permitir sobreventa: confirmar una reserva que supere los cupos disponibles del paquete o del transporte debe rechazarse, porque un viajero sin cupo queda varado en destino.
- **RNF-USA-02**: Un cliente debe poder completar una reserva en un flujo de máximo 4 pasos (paquete, transporte, pasajeros, resumen) con la posibilidad de volver a cualquier paso sin perder datos.
- **RNF-PRI-02**: Un Cliente solo puede consultar sus propios datos, reservas, pasajeros, pagos, PQR e informes.

### Entidades clave (Key Entities)

- **Reserva**: Reserva de un paquete. Atributos: id_reserva, codigo, id_cliente, id_paquete, id_programacion, numero_pasajeros, valor_total, estado, documentacion_completa, motivo_cancelacion, created_at.
- **Pasajero**: Viajero de una reserva. Atributos: id_pasajero, id_reserva, nombre_completo, tipo_documento, numero_documento, fecha_nacimiento, telefono, es_principal, UNIQUE(id_reserva, numero_documento).

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: Un cliente completa una reserva en menos de 5 minutos.
- **SC-002**: El 0 % de los paquetes queda con sobreventa en las pruebas de concurrencia.
- **SC-003**: El personal identifica las reservas con pago pendiente o documentación incompleta en el panel en menos de 10 segundos.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 004-paquetes-turisticos, 008-transporte.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/reservas` | Reservar un paquete con su transporte | HU-50 |
| GET | `/api/v1/catalogo/paquetes/:id/disponibilidad` | Listar o consultar disponibilidad | HU-50 |
| GET | `/api/v1/reservas?page&limit&desde&hasta&estado&destino&proveedor&cliente` | Supervisar las reservas en un panel | HU-51 |
| GET | `/api/v1/reservas/:id` | Consultar detalle (reservas) | HU-51 |
| POST | `/api/v1/reservas/:id/voucher/envio` | Registrar (envio) | HU-51 |
| PATCH | `/api/v1/reservas/:id/confirmacion` | Confirmar, modificar o cancelar una reserva | HU-52 |
| PUT | `/api/v1/reservas/:id` | Actualizar (reservas) | HU-52 |
| PATCH | `/api/v1/reservas/:id/cancelacion` | Actualizar cancelacion | HU-52, HU-54 |
| GET | `/api/v1/clientes/me/reservas` | Consultar mis reservas y generar el informe de viaje | HU-53 |
| GET | `/api/v1/reservas/:id/informe.pdf` | Listar o consultar informe.pdf | HU-53 |

**Pantallas (frontend vanilla):**

- Portal del cliente › Reservar (asistente de 4 pasos) — HU-50
- Reservas › Panel; Reservas › Detalle — HU-51
- Reservas › Detalle (Confirmar, Editar, Reasignar, Cancelar) — HU-52
- Portal del cliente › Mis reservas; Mis reservas › Detalle — HU-53
- Portal del cliente › Mis reservas › Cancelar — HU-54

**Modelo de datos (lógico):**

*Reserva*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_reserva | INT | PK |
| codigo | VARCHAR(12) | único (p. ej. RV-2026-0154) |
| id_cliente | INT | FK → Cliente |
| id_paquete | INT | FK |
| id_programacion | INT | FK → ProgramacionTransporte, opcional |
| numero_pasajeros | TINYINT | ≥ 1 |
| valor_total | DECIMAL(12,2) | calculado |
| estado | ENUM('pendiente','confirmada','cancelada','finalizada') |  |
| documentacion_completa | BOOLEAN |  |
| motivo_cancelacion | VARCHAR(200) |  |
| created_at | DATETIME |  |

*Pasajero*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_pasajero | INT | PK |
| id_reserva | INT | FK |
| nombre_completo | VARCHAR(100) |  |
| tipo_documento | ENUM('CC','TI','RC','CE','PAS') |  |
| numero_documento | VARCHAR(20) |  |
| fecha_nacimiento | DATE |  |
| telefono | VARCHAR(15) |  |
| es_principal | BOOLEAN |  |
| UNIQUE(id_reserva, numero_documento) |  |  |

**Reglas de negocio:**

- **RN-18**: El total de pasajeros de las reservas pendientes y confirmadas de un paquete no puede superar su capacidad, ni los del transporte programado su capacidad.
- **RN-19**: El valor total de la reserva es precio por persona × pasajeros + transporte; lo calcula el servidor con el precio vigente al crear la reserva.
- **RN-20**: Toda reserva tiene al menos un pasajero principal con datos completos; un mismo documento no se repite en la misma reserva.

**Validaciones de campos por historia:**

- HU-50: id_paquete (publicado, con cupos); id_programacion (opcional, del mismo paquete); pasajeros (1..cupos): nombre_completo (3–100), tipo_documento, numero_documento (5–20, sin repetir en la reserva), fecha_nacimiento (pasada), telefono (opcional); autorización de datos de los pasajeros

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-50 | RF-RES-01, RF-RES-02, RF-RES-03, RF-RES-04, RF-RES-05 | HU_46 |
| 2 | HU-51 | RF-RES-06, RF-RES-07, RF-RES-08 | HU_45 |
| 3 | HU-52 | RF-RES-09, RF-RES-10, RF-RES-11, RF-RES-12 | HU_45 |
| 4 | HU-53 | RF-RES-13, RF-RES-14, RF-RES-15 | HU_47 |
| 5 | HU-54 | RF-RES-16, RF-RES-17 | Inferida (ficha) |

