# Plan de implementación — Roles y permisos

## Información de la especificación

- **Spec**: `001-roles-permisos`
- **Rama de feature**: `001-roles-permisos`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/001-roles-permisos/spec.md`

## Resumen

Define los roles del sistema y los módulos a los que cada rol tiene acceso. Es la base del control de acceso de todas las demás características. Actores: Administrador.

## Historias de usuario

- Historia 1 — Crear un rol (Prioridad: P1) · HU-01
- Historia 2 — Editar un rol (Prioridad: P1) · HU-02
- Historia 3 — Listar y filtrar roles (Prioridad: P2) · HU-03
- Historia 4 — Cambiar el estado de un rol (Prioridad: P1) · HU-04
- Historia 5 — Ver el detalle de un rol (Prioridad: P2) · HU-05
- Historia 6 — Asignar módulos a un rol (Prioridad: P1) · HU-06
- Historia 7 — Ver los módulos asociados a un rol (Prioridad: P2) · HU-07
- Historia 8 — Retirar un módulo de un rol (Prioridad: P2) · HU-08

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/001-roles-permisos/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Rol, Modulo, Permiso) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/001-roles-permisos/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir al Administrador crear roles con nombre (obligatorio, máximo 80 caracteres), descripción (máximo 250) y estado. *(RF-ROL-01 · HU-01)*
- **FR-002**: El sistema DEBE rechazar nombres de rol duplicados sin distinguir mayúsculas ni espacios extremos. *(RF-ROL-02 · HU-01)*
- **FR-003**: El sistema DEBE solicitar confirmación antes de crear el rol. *(RF-ROL-03 · HU-01)*
- **FR-004**: El sistema DEBE permitir editar nombre, descripción y estado de un rol, solicitando confirmación. *(RF-ROL-04 · HU-02)*
- **FR-005**: El sistema DEBE impedir cambiar el nombre de un rol por uno ya registrado o renombrar un rol base. *(RF-ROL-05 · HU-02)*
- **FR-006**: El sistema DEBE listar los roles con nombre, descripción, número de usuarios asignados y estado, con paginación y filtro por nombre y estado. *(RF-ROL-06 · HU-03)*
- **FR-007**: El sistema DEBE restringir el listado de roles a usuarios con permiso sobre el módulo Roles. *(RF-ROL-07 · HU-03)*
- **FR-008**: El sistema DEBE permitir cambiar el estado de un rol entre activo e inactivo solo después de la confirmación del usuario. *(RF-ROL-08 · HU-04)*
- **FR-009**: El sistema DEBE rechazar la inactivación de un rol con usuarios activos o de un rol base. *(RF-ROL-09 · HU-04)*
- **FR-010**: El sistema DEBE mostrar el detalle de un rol con fecha de creación, módulos y permisos asociados y usuarios asignados. *(RF-ROL-10 · HU-05)*
- **FR-011**: El sistema DEBE mostrar un mensaje de error claro cuando el detalle no se pueda cargar. *(RF-ROL-11 · HU-05)*
- **FR-012**: El sistema DEBE permitir asignar a un rol uno o más módulos con permisos de ver, crear, editar y cambiar estado. *(RF-ROL-12 · HU-06)*
- **FR-013**: El sistema DEBE impedir asignaciones duplicadas de un mismo módulo a un rol. *(RF-ROL-13 · HU-06)*
- **FR-014**: El sistema DEBE aplicar los permisos asignados en el menú y en la autorización de la API. *(RF-ROL-14 · HU-06)*
- **FR-015**: El sistema DEBE listar los módulos asociados a un rol con sus permisos y estado. *(RF-ROL-15 · HU-07)*
- **FR-016**: El sistema DEBE permitir regresar desde la vista de módulos al detalle del rol o al listado de roles. *(RF-ROL-16 · HU-07)*
- **FR-017**: El sistema DEBE permitir retirar un módulo de un rol desde el detalle del rol, previa confirmación. *(RF-ROL-17 · HU-08)*
- **FR-018**: El sistema DEBE impedir retirar el último módulo de un rol activo y los módulos Roles y Usuarios del rol Administrador. *(RF-ROL-18 · HU-08)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/roles` | Crear un rol | HU-01 |
| PUT | `/api/v1/roles/:id` | Editar un rol | HU-02 |
| GET | `/api/v1/roles?page&limit&q&estado` | Listar y filtrar roles | HU-03 |
| PATCH | `/api/v1/roles/:id/estado` | Cambiar el estado de un rol | HU-04 |
| GET | `/api/v1/roles/:id` | Ver el detalle de un rol | HU-05 |
| POST | `/api/v1/roles/:id/modulos` | Asignar módulos a un rol | HU-06 |
| GET | `/api/v1/roles/:id/modulos` | Ver los módulos asociados a un rol | HU-07 |
| DELETE | `/api/v1/roles/:id/modulos/:idModulo` | Retirar un módulo de un rol | HU-08 |

## Criterios de éxito

- **SC-001**: El Administrador crea un rol y le asigna sus módulos en menos de 2 minutos.
- **SC-002**: El 100 % de las peticiones a módulos no asignados responde 403.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `f297379` | feat(001): roles y permisos - complete endpoints with business logic, RBAC, and sub-resources |
| `4f4f737` | feat(001-roles-permisos): roles y permisos |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
