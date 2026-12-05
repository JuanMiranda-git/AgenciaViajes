# Plan de implementación — Confirmaciones y notificaciones automáticas

## Información de la especificación

- **Spec**: `010-notificaciones`
- **Rama de feature**: `010-notificaciones`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/010-notificaciones/spec.md`

## Resumen

Envía automáticamente a los clientes la confirmación de su reserva, los recordatorios antes del viaje y los avisos de cambios o cancelaciones, con plantillas editables y registro de cada envío. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Configurar las notificaciones automáticas (Prioridad: P2) · HU-55
- Historia 2 — Enviar la confirmación de reserva (Prioridad: P1) · HU-56
- Historia 3 — Enviar recordatorios y avisos de cambios (Prioridad: P2) · HU-57
- Historia 4 — Consultar el registro de envíos y reenviar (Prioridad: P2) · HU-58

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/010-notificaciones/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (PlantillaNotificacion, EnvioNotificacion) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/010-notificaciones/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir activar y desactivar las notificaciones automáticas de forma global y por tipo (confirmación, recordatorio, cambio, cancelación). *(RF-NOT-01 · HU-55)*
- **FR-002**: El sistema DEBE permitir editar el asunto y el cuerpo de cada plantilla con variables permitidas y validar las variables al guardar. *(RF-NOT-02 · HU-55)*
- **FR-003**: El sistema DEBE enviar automáticamente al cliente, al confirmarse una reserva, un correo con el resumen, el voucher en PDF y los próximos pasos. *(RF-NOT-03 · HU-56)*
- **FR-004**: El sistema DEBE reintentar hasta 3 veces los envíos fallidos y registrar el resultado. *(RF-NOT-04 · HU-56)*
- **FR-005**: El sistema DEBE enviar un recordatorio 48 horas antes de la salida con itinerario, documentación requerida y contacto de emergencia. *(RF-NOT-05 · HU-57)*
- **FR-006**: El sistema DEBE enviar un aviso inmediato al cliente cuando su reserva se modifique o cancele. *(RF-NOT-06 · HU-57)*
- **FR-007**: El sistema DEBE registrar cada envío con fecha, tipo, destinatario, reserva, estado y error, y mostrarlo con filtros. *(RF-NOT-07 · HU-58)*
- **FR-008**: El sistema DEBE permitir reenviar las notificaciones fallidas. *(RF-NOT-08 · HU-58)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| GET | `/api/v1/notificaciones/configuracion` | Configurar las notificaciones automáticas | HU-55 |
| PUT | `/api/v1/notificaciones/configuracion` | Actualizar (configuracion) | HU-55 |
| PUT | `/api/v1/plantillas-notificacion/:tipo` | Actualizar (plantillas notificacion) | HU-55 |
| (servicio | `interno` | de notificaciones disparado por PATCH /api/v1/reservas/:id/confirmacion) | HU-56 |
| (tarea | `programada` | cada 15 minutos y servicio interno de notificaciones) | HU-57 |
| GET | `/api/v1/envios-notificacion?estado&tipo` | Consultar el registro de envíos y reenviar | HU-58 |
| POST | `/api/v1/envios-notificacion/:id/reenvio` | Registrar (reenvio) | HU-58 |

## Criterios de éxito

- **SC-001**: El 100 % de las reservas confirmadas genera su correo de confirmación en menos de 2 minutos.
- **SC-002**: Todo envío fallido queda en el registro con su error y puede reenviarse.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `1f380ea` | feat(010): notificaciones - configuracion singleton, plantillas por tipo, historial y reenvio |
| `85c5341` | feat(010-notificaciones): notificaciones |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
