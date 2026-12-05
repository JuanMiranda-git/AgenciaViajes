# Tareas — Ventas y pagos

Checklist derivado de `SRS/specs/011-ventas-pagos/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/011-ventas-pagos/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Venta**.
- [ ] Definir/validar el modelo y restricciones de **Pago**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE registrar ventas sobre reservas confirmadas con monto igual al valor de la reserva y fecha de venta automática. *(RF-VEN-...
- [ ] Implementar/validar FR-002: El sistema DEBE impedir ventas de reservas no confirmadas y más de una venta activa por reserva. *(RF-VEN-02 · HU-59)*
- [ ] Implementar/validar FR-003: El sistema DEBE generar un comprobante de pago descargable en PDF. *(RF-VEN-03 · HU-59)*
- [ ] Implementar/validar FR-004: El sistema DEBE registrar pagos y abonos de una venta con método (tarjeta, transferencia o efectivo), valor, referencia y resultado. *(RF...
- [ ] Implementar/validar FR-005: El sistema DEBE mantener la venta pendiente y mostrar el motivo cuando un pago sea rechazado, permitiendo reintentar con otro método sin ...
- [ ] Implementar/validar FR-006: El sistema DEBE impedir pagos que superen el saldo y marcar la venta como pagada cuando el saldo llegue a cero. *(RF-VEN-06 · HU-60)*
- [ ] Implementar/validar FR-007: El sistema DEBE listar las ventas con fecha, reserva, cliente, monto, saldo, métodos de pago y estado, filtrables por rango de fechas, es...
- [ ] Implementar/validar FR-008: El sistema DEBE mostrar los totales vendido y recaudado del filtro y exportarlo a CSV. *(RF-VEN-08 · HU-61)*
- [ ] Implementar/validar FR-009: El sistema DEBE permitir anular ventas con motivo obligatorio, registrando usuario y fecha. *(RF-VEN-09 · HU-62)*
- [ ] Implementar/validar FR-010: El sistema DEBE registrar el reembolso pendiente cuando la venta anulada tenga pagos aprobados. *(RF-VEN-10 · HU-62)*

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/011-ventas-pagos/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
