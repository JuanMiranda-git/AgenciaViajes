# Feature Specification: Confirmaciones y notificaciones automáticas

**Feature Branch**: `010-notificaciones`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.10 · **Historias**: HU-55 – HU-58  
**Input**: "Envía automáticamente a los clientes la confirmación de su reserva, los recordatorios antes del viaje y los avisos de cambios o cancelaciones, con plantillas editables y registro de cada envío. Actores: Administrador, Cliente."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Configurar las notificaciones automáticas (Prioridad: P2) · HU-55

**Como** Administrador, **quiero** activar o desactivar las notificaciones y editar sus plantillas, **para** mejorar la comunicación con los clientes.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite mejorar la comunicación con los clientes.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/notificaciones/configuracion`, `PUT /api/v1/notificaciones/configuracion`, `PUT /api/v1/plantillas-notificacion/:tipo` y en la pantalla «Configuración › Notificaciones», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** el panel de notificaciones, **cuando** apago el interruptor global, **entonces** no se envía ninguna notificación automática hasta encenderlo.
2. **Dado** el tipo «Recordatorio», **cuando** lo desactivo, **entonces** no se envían recordatorios pero sí confirmaciones y cambios.
3. **Dado** la plantilla de confirmación, **cuando** edito su asunto y cuerpo con la variable {nombre_cliente} y guardo, **entonces** los siguientes envíos usan el nuevo texto con la variable reemplazada.
4. **Dado** una variable no válida en la plantilla, **cuando** guardo, **entonces** el sistema la rechaza indicando las variables permitidas (422).

### Historia 2 — Enviar la confirmación de reserva (Prioridad: P1) · HU-56

**Como** Cliente, **quiero** recibir automáticamente la confirmación de mi reserva por correo, **para** tener la certeza de que mi viaje quedó reservado.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite tener la certeza de que mi viaje quedó reservado.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `(servicio interno` y en la pantalla «(correo) Plantilla de confirmación», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que mi reserva pasa a confirmada, **cuando** ocurre el evento, **entonces** recibo en menos de 2 minutos un correo con el resumen de la reserva, el voucher en PDF adjunto y los próximos pasos.
2. **Dado** que el envío falla, **cuando** el sistema reintenta 3 veces sin éxito, **entonces** el envío queda registrado como fallo con el error.

### Historia 3 — Enviar recordatorios y avisos de cambios (Prioridad: P2) · HU-57

**Como** Cliente, **quiero** recibir un recordatorio 48 horas antes del viaje y avisos inmediatos de cambios o cancelaciones, **para** prepararme para el viaje y enterarme a tiempo de cualquier novedad.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite prepararme para el viaje y enterarme a tiempo de cualquier novedad.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `(tarea programada` y en la pantalla «(correo) Plantillas de recordatorio, cambio y cancelación», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** una reserva confirmada con salida el 10/01/2027 a las 05:00, **cuando** son las 05:00 del 08/01/2027, **entonces** recibo el recordatorio con itinerario, documentación requerida y contacto de emergencia.
2. **Dado** que la agencia modifica o cancela mi reserva, **cuando** guarda el cambio, **entonces** recibo de inmediato el aviso con los cambios, nuevos horarios y políticas.

### Historia 4 — Consultar el registro de envíos y reenviar (Prioridad: P2) · HU-58

**Como** Administrador, **quiero** ver el historial de notificaciones enviadas y reenviar las fallidas, **para** asegurar que todos los clientes reciban su información.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite asegurar que todos los clientes reciban su información.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/envios-notificacion?estado&tipo`, `POST /api/v1/envios-notificacion/:id/reenvio` y en la pantalla «Configuración › Notificaciones › Registro de envíos», con los datos semilla, verificando los escenarios 1 a 2.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** envíos realizados, **cuando** abro el registro, **entonces** veo fecha, tipo, destinatario, reserva y estado (éxito/fallo), con filtro por estado.
2. **Dado** un envío fallido, **cuando** pulso Reenviar, **entonces** el sistema lo envía de nuevo y registra el nuevo resultado.

### Casos límite (Edge Cases)

- Variable mal escrita en una plantilla ({nombre_clinte}): el sistema la rechaza al guardar e indica las variables válidas.
- Reserva creada con viaje en menos de 48 horas: no se programa recordatorio.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE permitir activar y desactivar las notificaciones automáticas de forma global y por tipo (confirmación, recordatorio, cambio, cancelación). *(RF-NOT-01 · HU-55)*
- **FR-002**: El sistema DEBE permitir editar el asunto y el cuerpo de cada plantilla con variables permitidas y validar las variables al guardar. *(RF-NOT-02 · HU-55)*
- **FR-003**: El sistema DEBE enviar automáticamente al cliente, al confirmarse una reserva, un correo con el resumen, el voucher en PDF y los próximos pasos. *(RF-NOT-03 · HU-56)*
- **FR-004**: El sistema DEBE reintentar hasta 3 veces los envíos fallidos y registrar el resultado. *(RF-NOT-04 · HU-56)*
- **FR-005**: El sistema DEBE enviar un recordatorio 48 horas antes de la salida con itinerario, documentación requerida y contacto de emergencia. *(RF-NOT-05 · HU-57)*
- **FR-006**: El sistema DEBE enviar un aviso inmediato al cliente cuando su reserva se modifique o cancele. *(RF-NOT-06 · HU-57)*
- **FR-007**: El sistema DEBE registrar cada envío con fecha, tipo, destinatario, reserva, estado y error, y mostrarlo con filtros. *(RF-NOT-07 · HU-58)*
- **FR-008**: El sistema DEBE permitir reenviar las notificaciones fallidas. *(RF-NOT-08 · HU-58)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-REN-03**: Las confirmaciones automáticas deben enviarse en menos de 2 minutos desde el evento que las genera.

### Entidades clave (Key Entities)

- **PlantillaNotificacion**: Plantilla por tipo. Atributos: id_plantilla, tipo, asunto, cuerpo_html, activa.
- **EnvioNotificacion**: Registro de cada envío. Atributos: id_envio, id_plantilla, id_reserva, destinatario, fecha, estado, error, intentos.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El 100 % de las reservas confirmadas genera su correo de confirmación en menos de 2 minutos.
- **SC-002**: Todo envío fallido queda en el registro con su error y puede reenviarse.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 009-reservas.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| GET | `/api/v1/notificaciones/configuracion` | Configurar las notificaciones automáticas | HU-55 |
| PUT | `/api/v1/notificaciones/configuracion` | Actualizar (configuracion) | HU-55 |
| PUT | `/api/v1/plantillas-notificacion/:tipo` | Actualizar (plantillas notificacion) | HU-55 |
| (servicio | `interno` | de notificaciones disparado por PATCH /api/v1/reservas/:id/confirmacion) | HU-56 |
| (tarea | `programada` | cada 15 minutos y servicio interno de notificaciones) | HU-57 |
| GET | `/api/v1/envios-notificacion?estado&tipo` | Consultar el registro de envíos y reenviar | HU-58 |
| POST | `/api/v1/envios-notificacion/:id/reenvio` | Registrar (reenvio) | HU-58 |

**Pantallas (frontend vanilla):**

- Configuración › Notificaciones — HU-55
- (correo) Plantilla de confirmación — HU-56
- (correo) Plantillas de recordatorio, cambio y cancelación — HU-57
- Configuración › Notificaciones › Registro de envíos — HU-58

**Modelo de datos (lógico):**

*PlantillaNotificacion*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_plantilla | INT | PK |
| tipo | ENUM('confirmacion','recordatorio','cambio','cancelacion') | único |
| asunto | VARCHAR(150) |  |
| cuerpo_html | TEXT | admite variables {nombre_cliente}, {codigo_reserva}, {fecha_viaje}, {paquete} |
| activa | BOOLEAN |  |

*EnvioNotificacion*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_envio | INT | PK |
| id_plantilla | INT | FK |
| id_reserva | INT | FK |
| destinatario | VARCHAR(100) |  |
| fecha | DATETIME |  |
| estado | ENUM('exito','fallo') |  |
| error | VARCHAR(200) |  |
| intentos | TINYINT |  |

**Reglas de negocio:**

- **RN-21**: Si el interruptor global está apagado no se envía ninguna notificación automática; cada tipo puede activarse o desactivarse por separado.

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-55 | RF-NOT-01, RF-NOT-02 | SIN-CODIGO-F156 |
| 2 | HU-56 | RF-NOT-03, RF-NOT-04 | SIN-CODIGO-F156 |
| 3 | HU-57 | RF-NOT-05, RF-NOT-06 | SIN-CODIGO-F156 |
| 4 | HU-58 | RF-NOT-07, RF-NOT-08 | SIN-CODIGO-F156 |

