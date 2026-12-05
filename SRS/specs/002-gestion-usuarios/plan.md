# Plan de implementación — Gestión de usuarios

## Información de la especificación

- **Spec**: `002-gestion-usuarios`
- **Rama de feature**: `002-gestion-usuarios`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/002-gestion-usuarios/spec.md`

## Resumen

Administra las cuentas del personal de la agencia y de los clientes. El correo es el identificador de acceso y no se puede modificar. Actores: Administrador.

## Historias de usuario

- Historia 1 — Crear usuarios (Prioridad: P1) · HU-09
- Historia 2 — Listar usuarios (Prioridad: P1) · HU-10
- Historia 3 — Buscar usuarios (Prioridad: P2) · HU-11
- Historia 4 — Editar un usuario (Prioridad: P2) · HU-12
- Historia 5 — Ver el detalle de un usuario (Prioridad: P2) · HU-13
- Historia 6 — Cambiar el estado de un usuario (Prioridad: P1) · HU-14
- Historia 7 — Generar el reporte de usuarios (Prioridad: P3) · HU-15

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/002-gestion-usuarios/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (Usuario) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/002-gestion-usuarios/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE permitir al Administrador crear usuarios con nombre completo, correo, contraseña y rol como campos obligatorios. *(RF-USR-01 · HU-09)*
- **FR-002**: El sistema DEBE validar la unicidad del correo y la política de contraseña antes de crear el usuario. *(RF-USR-02 · HU-09)*
- **FR-003**: El sistema DEBE restringir la creación de usuarios a quienes tengan permiso sobre el módulo Usuarios. *(RF-USR-03 · HU-09)*
- **FR-004**: El sistema DEBE listar los usuarios con nombre, correo, rol, estado y fecha de creación, paginados. *(RF-USR-04 · HU-10)*
- **FR-005**: El sistema DEBE permitir filtrar el listado por nombre, correo y estado. *(RF-USR-05 · HU-10)*
- **FR-006**: El sistema DEBE buscar usuarios por id exacto o por coincidencia parcial de nombre o correo y mostrar nombre, correo y estado. *(RF-USR-06 · HU-11)*
- **FR-007**: El sistema DEBE informar «No se encontraron resultados» cuando la búsqueda no tenga coincidencias. *(RF-USR-07 · HU-11)*
- **FR-008**: El sistema DEBE permitir editar el nombre y el rol de un usuario. *(RF-USR-08 · HU-12)*
- **FR-009**: El sistema DEBE impedir la modificación del correo de un usuario. *(RF-USR-09 · HU-12)*
- **FR-010**: El sistema DEBE mostrar el detalle de un usuario sin exponer su contraseña, solo a usuarios con permiso sobre Usuarios. *(RF-USR-10 · HU-13)*
- **FR-011**: El sistema DEBE mostrar un mensaje de error con la causa cuando no pueda cargar el detalle. *(RF-USR-11 · HU-13)*
- **FR-012**: El sistema DEBE permitir cambiar el estado de un usuario entre activo e inactivo con una observación obligatoria de hasta 100 caracteres. *(RF-USR-12 · HU-14)*
- **FR-013**: El sistema DEBE impedir inactivar al único Administrador activo. *(RF-USR-13 · HU-14)*
- **FR-014**: El sistema DEBE mostrar un mensaje de éxito al cambiar el estado. *(RF-USR-14 · HU-14)*
- **FR-015**: El sistema DEBE generar un reporte de usuarios por rol y estado con fecha de creación, último acceso y totales por estado, exportable a CSV y PDF. *(RF-USR-15 · HU-15)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/usuarios` | Crear usuarios | HU-09 |
| GET | `/api/v1/usuarios?page&limit&q&estado&rol` | Listar usuarios | HU-10 |
| GET | `/api/v1/usuarios?q` | Buscar usuarios | HU-11 |
| PUT | `/api/v1/usuarios/:id` | Editar un usuario | HU-12 |
| GET | `/api/v1/usuarios/:id` | Ver el detalle de un usuario | HU-13 |
| PATCH | `/api/v1/usuarios/:id/estado` | Cambiar el estado de un usuario | HU-14 |
| GET | `/api/v1/reportes/usuarios?rol&estado&formato` | Generar el reporte de usuarios | HU-15 |

## Criterios de éxito

- **SC-001**: El Administrador encuentra cualquier usuario en menos de 10 segundos con la búsqueda.
- **SC-002**: El 100 % de los usuarios inactivos o bloqueados es rechazado al iniciar sesión.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `e0ee000` | feat(002): gestion de usuarios - bcrypt, immutable email, last-admin guard, reports |
| `4f95b7b` | feat(002-gestion-usuarios): gestion de usuarios |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
