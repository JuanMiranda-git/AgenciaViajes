# Plan de implementación — Reservas

## Información de la especificación

- **Spec**: `009-reservas`
- **Rama de feature**: `009-reservas`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/009-reservas/spec.md`

## Resumen

Permite a los clientes reservar paquetes con su transporte y pasajeros en un flujo unificado, y al personal supervisar, modificar y cancelar reservas desde un panel centralizado, evitando sobreventa. Actores: Cliente, Administrador.

## Historias de usuario

- Historia 1 — Reservar un paquete con su transporte (Prioridad: P1) · HU-50
- Historia 2 — Supervisar las reservas en un panel (Prioridad: P1) · HU-51
- Historia 3 — Confirmar, modificar o cancelar una reserva (Prioridad: P1) · HU-52
- Historia 4 — Consultar mis reservas y generar el informe de viaje (Prioridad: P2) · HU-53
- Historia 5 — Cancelar mi reserva (Prioridad: P2) · HU-54

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/009-reservas/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Reserva, Pasajero) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/009-reservas/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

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

## API prevista (referencia de la spec)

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

## Criterios de éxito

- **SC-001**: Un cliente completa una reserva en menos de 5 minutos.
- **SC-002**: El 0 % de los paquetes queda con sobreventa en las pruebas de concurrencia.
- **SC-003**: El personal identifica las reservas con pago pendiente o documentación incompleta en el panel en menos de 10 segundos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `66d2247` | feat(009): reservas - codigo RV, cupos, state machine, cancelacion y pasajeros |
| `1608885` | feat(009-reservas): reservas |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
