# Plan de implementación — Ventas y pagos

## Información de la especificación

- **Spec**: `011-ventas-pagos`
- **Rama de feature**: `011-ventas-pagos`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/011-ventas-pagos/spec.md`

## Resumen

Formaliza el cobro de las reservas confirmadas: registra la venta, los pagos y abonos con diferentes métodos, emite comprobantes y permite consultar el historial y conciliar la caja. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Registrar una venta asociada a una reserva (Prioridad: P1) · HU-59
- Historia 2 — Registrar pagos y abonos (Prioridad: P1) · HU-60
- Historia 3 — Consultar el historial de ventas (Prioridad: P2) · HU-61
- Historia 4 — Anular una venta (Prioridad: P2) · HU-62

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/011-ventas-pagos/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Venta, Pago) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/011-ventas-pagos/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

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

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/ventas` | Registrar una venta asociada a una reserva | HU-59 |
| GET | `/api/v1/ventas/:id/comprobante.pdf` | Listar o consultar comprobante.pdf | HU-59 |
| POST | `/api/v1/ventas/:id/pagos` | Registrar pagos y abonos | HU-60 |
| GET | `/api/v1/ventas?desde&hasta&estado&metodo&formato` | Consultar el historial de ventas | HU-61 |
| PATCH | `/api/v1/ventas/:id/anulacion` | Anular una venta | HU-62 |

## Criterios de éxito

- **SC-001**: Los totales del historial de ventas coinciden con la suma de pagos aprobados en el 100 % de las pruebas.
- **SC-002**: El comprobante se genera en menos de 3 segundos tras confirmar el pago.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `ea1503e` | feat(011): ventas y pagos - solo reservas confirmadas, saldo, anulacion y reembolso |
| `cb12d7a` | feat(011-ventas-pagos): ventas y pagos |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
