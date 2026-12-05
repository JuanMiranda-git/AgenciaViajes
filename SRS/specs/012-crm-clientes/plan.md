# Plan de implementación — Relación con clientes (CRM)

## Información de la especificación

- **Spec**: `012-crm-clientes`
- **Rama de feature**: `012-crm-clientes`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/012-crm-clientes/spec.md`

## Resumen

Registra y gestiona la información de los clientes, sus preferencias, interacciones, clasificación por intereses e historial de reservas, y atiende sus peticiones, quejas y reclamos. Actores: Administrador, Cliente.

## Historias de usuario

- Historia 1 — Registrar una interacción con un cliente (Prioridad: P2) · HU-63
- Historia 2 — Clasificar a los clientes por intereses (Prioridad: P2) · HU-64
- Historia 3 — Consultar el historial completo de un cliente (Prioridad: P2) · HU-65
- Historia 4 — Registrar y actualizar la ficha del cliente (Prioridad: P1) · HU-66
- Historia 5 — Radicar una PQR (Prioridad: P2) · HU-67
- Historia 6 — Responder una PQR (Prioridad: P2) · HU-68

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/012-crm-clientes/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Cliente, Interaccion, CategoriaInteres, ClienteCategoria, PQR) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/012-crm-clientes/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE registrar interacciones con cliente, tipo, descripción y resultado, asignando automáticamente fecha, hora y usuario. *(RF-CRM-01 · HU-63)*
- **FR-002**: El sistema DEBE permitir crear categorías de interés y asignar una o más a cada cliente. *(RF-CRM-02 · HU-64)*
- **FR-003**: El sistema DEBE filtrar clientes por categoría y exportar el listado para campañas. *(RF-CRM-03 · HU-64)*
- **FR-004**: El sistema DEBE mostrar en una vista el historial del cliente con reservas, ventas, interacciones, PQR y encuestas ordenados por fecha. *(RF-CRM-04 · HU-65)*
- **FR-005**: El sistema DEBE permitir registrar fichas de cliente con documento, nombre, correo, celular, fecha de nacimiento, ciudad, preferencias y autorización de datos, con o sin cuenta de usuario. *(RF-CRM-05 · HU-66)*
- **FR-006**: El sistema DEBE impedir fichas duplicadas por documento y vincular la ficha a la cuenta cuando el cliente se registre. *(RF-CRM-06 · HU-66)*
- **FR-007**: El sistema DEBE permitir al Cliente actualizar sus datos de contacto y preferencias. *(RF-CRM-07 · HU-66)*
- **FR-008**: El sistema DEBE listar y buscar clientes por documento, nombre o correo. *(RF-CRM-08 · HU-66)*
- **FR-009**: El sistema DEBE permitir al Cliente radicar PQR con tipo, descripción y reserva opcional, asignando un número de radicado. *(RF-CRM-09 · HU-67)*
- **FR-010**: El sistema DEBE enviar al cliente el radicado por correo y mostrarle el estado y la respuesta de sus PQR. *(RF-CRM-10 · HU-67)*
- **FR-011**: El sistema DEBE mostrar la bandeja de PQR con días transcurridos y resaltar las que superen 10 días. *(RF-CRM-11 · HU-68)*
- **FR-012**: El sistema DEBE permitir responder una PQR, notificando la respuesta al cliente, y cerrarla. *(RF-CRM-12 · HU-68)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/clientes/:id/interacciones` | Registrar una interacción con un cliente | HU-63 |
| GET | `/api/v1/categorias-interes` | Clasificar a los clientes por intereses | HU-64 |
| POST | `/api/v1/categorias-interes` | Registrar (categorias interes) | HU-64 |
| PUT | `/api/v1/clientes/:id/categorias` | Actualizar (categorias) | HU-64 |
| GET | `/api/v1/clientes?categoria` | Listar o consultar clientes | HU-64 |
| GET | `/api/v1/clientes/:id/historial` | Consultar el historial completo de un cliente | HU-65 |
| POST | `/api/v1/clientes` | Registrar y actualizar la ficha del cliente | HU-66 |
| GET | `/api/v1/clientes?q` | Listar o consultar clientes | HU-66 |
| PUT | `/api/v1/clientes/:id` | Actualizar (clientes) | HU-66 |
| PUT | `/api/v1/clientes/me` | Actualizar (me) | HU-66 |
| POST | `/api/v1/pqr` | Radicar una PQR | HU-67 |
| GET | `/api/v1/clientes/me/pqr` | Listar o consultar pqr | HU-67 |
| GET | `/api/v1/pqr?estado` | Responder una PQR | HU-68 |
| PATCH | `/api/v1/pqr/:id/respuesta` | Actualizar respuesta | HU-68 |
| PATCH | `/api/v1/pqr/:id/cierre` | Actualizar cierre | HU-68 |

## Criterios de éxito

- **SC-001**: El personal ve en una sola vista el historial completo de un cliente en menos de 5 segundos.
- **SC-002**: El 100 % de las PQR tiene radicado y fecha de respuesta registrada.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `67b2108` | feat(012): CRM clientes - fichas, historial, interacciones, categorias y PQR |
| `8057610` | feat(012-crm-clientes): CRM de clientes |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
