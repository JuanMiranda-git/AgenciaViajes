# Tareas — Relación con clientes (CRM)

Checklist derivado de `SRS/specs/012-crm-clientes/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/012-crm-clientes/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Cliente**.
- [ ] Definir/validar el modelo y restricciones de **Interaccion**.
- [ ] Definir/validar el modelo y restricciones de **CategoriaInteres**.
- [ ] Definir/validar el modelo y restricciones de **ClienteCategoria**.
- [ ] Definir/validar el modelo y restricciones de **PQR**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE registrar interacciones con cliente, tipo, descripción y resultado, asignando automáticamente fecha, hora y usuario. *(RF...
- [ ] Implementar/validar FR-002: El sistema DEBE permitir crear categorías de interés y asignar una o más a cada cliente. *(RF-CRM-02 · HU-64)*
- [ ] Implementar/validar FR-003: El sistema DEBE filtrar clientes por categoría y exportar el listado para campañas. *(RF-CRM-03 · HU-64)*
- [ ] Implementar/validar FR-004: El sistema DEBE mostrar en una vista el historial del cliente con reservas, ventas, interacciones, PQR y encuestas ordenados por fecha. *...
- [ ] Implementar/validar FR-005: El sistema DEBE permitir registrar fichas de cliente con documento, nombre, correo, celular, fecha de nacimiento, ciudad, preferencias y ...
- [ ] Implementar/validar FR-006: El sistema DEBE impedir fichas duplicadas por documento y vincular la ficha a la cuenta cuando el cliente se registre. *(RF-CRM-06 · HU-66)*
- [ ] Implementar/validar FR-007: El sistema DEBE permitir al Cliente actualizar sus datos de contacto y preferencias. *(RF-CRM-07 · HU-66)*
- [ ] Implementar/validar FR-008: El sistema DEBE listar y buscar clientes por documento, nombre o correo. *(RF-CRM-08 · HU-66)*
- [ ] Implementar/validar FR-009: El sistema DEBE permitir al Cliente radicar PQR con tipo, descripción y reserva opcional, asignando un número de radicado. *(RF-CRM-09 · ...
- [ ] Implementar/validar FR-010: El sistema DEBE enviar al cliente el radicado por correo y mostrarle el estado y la respuesta de sus PQR. *(RF-CRM-10 · HU-67)*
- [ ] Implementar/validar FR-011: El sistema DEBE mostrar la bandeja de PQR con días transcurridos y resaltar las que superen 10 días. *(RF-CRM-11 · HU-68)*
- [ ] Implementar/validar FR-012: El sistema DEBE permitir responder una PQR, notificando la respuesta al cliente, y cerrarla. *(RF-CRM-12 · HU-68)*

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/012-crm-clientes/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
