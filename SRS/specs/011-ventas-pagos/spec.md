# Feature Specification: Ventas y pagos

**Feature Branch**: `011-ventas-pagos`  
**Created**: 2026-11-21  
**Status**: Draft  
**Proyecto**: Sistema de Gestión de Operaciones Turísticas (Agencia de Viajes Tours (Sabaneta)) · **SRS**: `SRS-Agencia_Viajes-v2.0.md` §4.11 · **Historias**: HU-59 – HU-62  
**Input**: "Formaliza el cobro de las reservas confirmadas: registra la venta, los pagos y abonos con diferentes métodos, emite comprobantes y permite consultar el historial y conciliar la caja. Actores: Administrador, Cliente."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés. Antes de `/speckit.plan`, ejecute `/speckit.clarify` si hay marcas `[NEEDS CLARIFICATION]`.

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 1 — Registrar una venta asociada a una reserva (Prioridad: P1) · HU-59

**Como** Administrador, **quiero** registrar la venta de una reserva confirmada, **para** formalizar el cobro del servicio y emitir el comprobante.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite formalizar el cobro del servicio y emitir el comprobante.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/ventas`, `GET /api/v1/ventas/:id/comprobante.pdf` y en la pantalla «Ventas › Nueva venta; Reservas › Detalle (Registrar venta)», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** la reserva confirmada RV-2026-0154 por $ 5.000.000, **cuando** registro la venta, **entonces** el sistema la crea pendiente con monto $ 5.000.000, fecha y hora automáticas y saldo igual al monto.
2. **Dado** una reserva pendiente o cancelada, **cuando** intento registrar su venta, **entonces** el sistema lo rechaza con «La reserva debe estar confirmada» (409).
3. **Dado** que la reserva ya tiene una venta activa, **cuando** intento registrar otra, **entonces** el sistema responde 409.
4. **Dado** la venta pagada, **cuando** la consulto, **entonces** puedo descargar el comprobante en PDF.

### Historia 2 — Registrar pagos y abonos (Prioridad: P1) · HU-60

**Como** Administrador, **quiero** registrar pagos o abonos de una venta con tarjeta, transferencia o efectivo, **para** ofrecer flexibilidad de pago al cliente.

**Por qué esta prioridad (Why this priority)**: Prioridad Alta en el backlog del proyecto. Aporta valor porque permite ofrecer flexibilidad de pago al cliente.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `POST /api/v1/ventas/:id/pagos` y en la pantalla «Ventas › Detalle › Registrar pago», con los datos semilla, verificando los escenarios 1 a 4.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** una venta pendiente con saldo $ 5.000.000, **cuando** registro un abono por transferencia de $ 2.000.000 con su referencia, **entonces** el saldo queda en $ 3.000.000 y se emite el comprobante del abono.
2. **Dado** un pago con tarjeta rechazado por la pasarela, **cuando** lo registro, **entonces** la venta sigue pendiente y se muestra el motivo del rechazo.
3. **Dado** el pago rechazado, **cuando** reintento con otro método, **entonces** se registra un nuevo pago en la misma venta sin duplicarla.
4. **Dado** un pago mayor al saldo, **cuando** intento registrarlo, **entonces** el sistema lo rechaza (422); cuando el saldo llega a 0, la venta pasa a pagada.

### Historia 3 — Consultar el historial de ventas (Prioridad: P2) · HU-61

**Como** Administrador, **quiero** consultar las ventas por rango de fechas, **para** analizar ingresos y conciliar la caja.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite analizar ingresos y conciliar la caja.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `GET /api/v1/ventas?desde&hasta&estado&metodo&formato` y en la pantalla «Ventas (historial)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** ventas registradas, **cuando** filtro del 01/12/2026 al 31/12/2026, **entonces** veo fecha, reserva, cliente, monto, saldo, método de los pagos y estado, con el total vendido y el total recaudado.
2. **Dado** el historial, **cuando** filtro por estado o método de pago, **entonces** los totales se recalculan.
3. **Dado** el historial, **cuando** lo exporto, **entonces** descargo un CSV con las ventas filtradas.

### Historia 4 — Anular una venta (Prioridad: P2) · HU-62

**Como** Administrador, **quiero** anular una venta registrada por error o por cancelación de la reserva, **para** mantener la información financiera correcta.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite mantener la información financiera correcta.

**Prueba independiente (Independent Test)**: Se prueba de forma aislada invocando `PATCH /api/v1/ventas/:id/anulacion` y en la pantalla «Ventas › Detalle (Anular)», con los datos semilla, verificando los escenarios 1 a 3.

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** una venta pendiente sin pagos, **cuando** la anulo con motivo, **entonces** queda anulada y deja de sumar en el historial.
2. **Dado** una venta con pagos aprobados, **cuando** la anulo, **entonces** queda anulada con reembolso pendiente por el valor pagado, según la política de cancelación.
3. **Dado** que no escribo el motivo, **cuando** confirmo, **entonces** el sistema lo exige (422).

### Casos límite (Edge Cases)

- Se intenta reintentar un pago rechazado: se registra como un nuevo pago de la misma venta, sin duplicarla.
- Se anula una venta con pagos aprobados: queda pendiente el reembolso según la política (TBD-04).

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-001**: El sistema DEBE registrar ventas sobre reservas confirmadas con monto igual al valor de la reserva y fecha de venta automática. *(RF-VEN-01 · HU-59)*
- **FR-002**: El sistema DEBE impedir ventas de reservas no confirmadas y más de una venta activa por reserva. *(RF-VEN-02 · HU-59)*
- **FR-003**: El sistema DEBE generar un comprobante de pago descargable en PDF. *(RF-VEN-03 · HU-59)*
- **FR-004**: El sistema DEBE registrar pagos y abonos de una venta con método (tarjeta, transferencia o efectivo), valor, referencia y resultado. *(RF-VEN-04 · HU-60)*
- **FR-005**: El sistema DEBE mantener la venta pendiente y mostrar el motivo cuando un pago sea rechazado, permitiendo reintentar con otro método sin duplicar la venta. *(RF-VEN-05 · HU-60)*
- **FR-006**: El sistema DEBE impedir pagos que superen el saldo y marcar la venta como pagada cuando el saldo llegue a cero. *(RF-VEN-06 · HU-60)*
- **FR-007**: El sistema DEBE listar las ventas con fecha, reserva, cliente, monto, saldo, métodos de pago y estado, filtrables por rango de fechas, estado y método. *(RF-VEN-07 · HU-61)*
- **FR-008**: El sistema DEBE mostrar los totales vendido y recaudado del filtro y exportarlo a CSV. *(RF-VEN-08 · HU-61)*
- **FR-009**: El sistema DEBE permitir anular ventas con motivo obligatorio, registrando usuario y fecha. *(RF-VEN-09 · HU-62)*
- **FR-010**: El sistema DEBE registrar el reembolso pendiente cuando la venta anulada tenga pagos aprobados. *(RF-VEN-10 · HU-62)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-SEG-07**: El sistema debe registrar en bitácora (usuario, fecha, acción, registro, valores anterior y nuevo) los cambios de roles y permisos, estados de usuarios, contratos, anulaciones de ventas y cancelaciones de reservas.

### Entidades clave (Key Entities)

- **Venta**: Cobro de una reserva. Atributos: id_venta, id_reserva, monto, saldo, fecha_venta, estado, motivo_anulacion.
- **Pago**: Pago o abono. Atributos: id_pago, id_venta, metodo, valor, referencia, resultado, motivo_rechazo, comprobante_numero, fecha.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: Los totales del historial de ventas coinciden con la suma de pagos aprobados en el 100 % de las pruebas.
- **SC-002**: El comprobante se genera en menos de 3 segundos tras confirmar el pago.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 009-reservas.
- La autenticación JWT y la autorización por permisos están disponibles (spec de acceso); mientras no lo estén, los endpoints se prueban con un usuario semilla.

## Insumos para `/speckit.plan` (no normativo)

Detalle orientativo para el plan técnico. No reemplaza las decisiones del plan, pero cualquier desviación debe quedar justificada en `plan.md`.

**API REST sugerida** (base `/api/v1`, sobre `{ ok, data, meta, error }`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/ventas` | Registrar una venta asociada a una reserva | HU-59 |
| GET | `/api/v1/ventas/:id/comprobante.pdf` | Listar o consultar comprobante.pdf | HU-59 |
| POST | `/api/v1/ventas/:id/pagos` | Registrar pagos y abonos | HU-60 |
| GET | `/api/v1/ventas?desde&hasta&estado&metodo&formato` | Consultar el historial de ventas | HU-61 |
| PATCH | `/api/v1/ventas/:id/anulacion` | Anular una venta | HU-62 |

**Pantallas (frontend vanilla):**

- Ventas › Nueva venta; Reservas › Detalle (Registrar venta) — HU-59
- Ventas › Detalle › Registrar pago — HU-60
- Ventas (historial) — HU-61
- Ventas › Detalle (Anular) — HU-62

**Modelo de datos (lógico):**

*Venta*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_venta | INT | PK |
| id_reserva | INT | FK, único entre ventas no anuladas |
| monto | DECIMAL(12,2) | = valor de la reserva |
| saldo | DECIMAL(12,2) | calculado |
| fecha_venta | DATETIME |  |
| estado | ENUM('pendiente','pagada','anulada') |  |
| motivo_anulacion | VARCHAR(200) |  |

*Pago*

| Atributo | Tipo | Restricciones |
|---|---|---|
| id_pago | INT | PK |
| id_venta | INT | FK |
| metodo | ENUM('tarjeta','transferencia','efectivo') |  |
| valor | DECIMAL(12,2) | > 0, ≤ saldo |
| referencia | VARCHAR(40) | obligatoria salvo efectivo |
| resultado | ENUM('aprobado','rechazado') |  |
| motivo_rechazo | VARCHAR(150) |  |
| comprobante_numero | VARCHAR(20) | consecutivo |
| fecha | DATETIME |  |

**Reglas de negocio:**

- **RN-22**: Solo se registra una venta sobre una reserva confirmada y una reserva tiene como máximo una venta no anulada.
- **RN-23**: La venta queda pagada cuando la suma de pagos aprobados iguala el monto; un pago no puede superar el saldo.
- **RN-24**: Un pago rechazado no cambia el saldo y la venta continúa pendiente.

**Validaciones de campos por historia:**

- HU-60: metodo (tarjeta | transferencia | efectivo); valor (> 0, ≤ saldo); referencia (4–40, obligatoria salvo efectivo); resultado (aprobado | rechazado); motivo_rechazo (si rechazado)

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 1 | HU-59 | RF-VEN-01, RF-VEN-02, RF-VEN-03 | HU_48 |
| 2 | HU-60 | RF-VEN-04, RF-VEN-05, RF-VEN-06 | HU_49 |
| 3 | HU-61 | RF-VEN-07, RF-VEN-08 | HU_50 |
| 4 | HU-62 | RF-VEN-09, RF-VEN-10 | Inferida (ficha) |

