# Tareas — Reservas

Checklist derivado de `SRS/specs/009-reservas/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/009-reservas/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Reserva**.
- [ ] Definir/validar el modelo y restricciones de **Pasajero**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE permitir al Cliente reservar un paquete publicado en un formulario de pasos (paquete, transporte, pasajeros, resumen) con...
- [ ] Implementar/validar FR-002: El sistema DEBE autocompletar los datos del cliente como pasajero principal, permitiendo editarlos. *(RF-RES-02 · HU-50)*
- [ ] Implementar/validar FR-003: El sistema DEBE validar datos completos de todos los pasajeros y la compatibilidad de fechas del transporte con el paquete. *(RF-RES-03 ·...
- [ ] Implementar/validar FR-004: El sistema DEBE calcular el valor total en el servidor y descontar cupos del paquete y del transporte en la misma transacción, rechazando...
- [ ] Implementar/validar FR-005: El sistema DEBE mostrar un resumen con pasajeros, servicios, valor y políticas antes de confirmar, y emitir el comprobante de la reserva....
- [ ] Implementar/validar FR-006: El sistema DEBE mostrar un panel de reservas con filtros por fechas de viaje, estado, destino, proveedor y cliente. *(RF-RES-06 · HU-51)*
- [ ] Implementar/validar FR-007: El sistema DEBE señalar visualmente las reservas con documentación incompleta, pago pendiente y cambios recientes. *(RF-RES-07 · HU-51)*
- [ ] Implementar/validar FR-008: El sistema DEBE ofrecer desde cada reserva el contacto con el cliente por WhatsApp o correo con datos precargados y el reenvío del vouche...
- [ ] Implementar/validar FR-009: El sistema DEBE permitir confirmar reservas pendientes y notificar al cliente con el voucher. *(RF-RES-09 · HU-52)*
- [ ] Implementar/validar FR-010: El sistema DEBE permitir editar fechas, pasajeros y servicios adicionales y reasignar proveedor de una reserva, revalidando cupos y recal...
- [ ] Implementar/validar FR-011: El sistema DEBE impedir cambios que generen sobreventa o fechas incoherentes. *(RF-RES-11 · HU-52)*
- [ ] Implementar/validar FR-012: El sistema DEBE permitir cancelar reservas con motivo, liberar los cupos y notificar al cliente opcionalmente. *(RF-RES-12 · HU-52)*
- [ ] Implementar/validar los requerimientos funcionales restantes (5 adicionales) según la spec.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/009-reservas/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
