# Plan de implementación — Gestión de acceso

## Información de la especificación

- **Spec**: `003-gestion-acceso`
- **Rama de feature**: `003-gestion-acceso`
- **Fecha de creación**: 2026-11-21
- **Estado**: Draft
- **Fuente**: `SRS/specs/003-gestion-acceso/spec.md`

## Resumen

Controla el ingreso de administradores y clientes con correo y contraseña, el registro de nuevos clientes y la recuperación de la contraseña por correo. Actores: Administrador, Cliente, Visitante.

## Historias de usuario

- Historia 1 — Iniciar sesión (Prioridad: P1) · HU-16
- Historia 2 — Cerrar sesión (Prioridad: P1) · HU-17
- Historia 3 — Solicitar la recuperación de contraseña (Prioridad: P1) · HU-18
- Historia 4 — Restablecer la contraseña (Prioridad: P1) · HU-19
- Historia 5 — Registrarme como cliente (Prioridad: P1) · HU-20

## Plan de ejecución

### 1. Preparación y alineación con la especificación
Revisar `SRS/specs/003-gestion-acceso/spec.md`, confirmar dependencias con otros módulos y definir el contrato de API (rutas, payloads, códigos de error y reglas de negocio) antes de codificar.

### 2. Modelo de datos y migraciones
Definir/ajustar las entidades involucradas (TokenRecuperacion) y sus restricciones (claves foráneas, unicidad, estados y valores por defecto) en la capa de base de datos, manteniendo compatibilidad con el esquema existente.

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
Ejecutar pruebas manuales (Postman/curl) sobre cada endpoint (casos felices, validaciones y errores), y registrar los resultados en `Pruebas/specs/003-gestion-acceso/` con el formato JSON acordado (método, endpoint, fecha, resultado).

### 7. Documentación y cierre
Actualizar documentación técnica (README/endpoints) si aplica, dejar trazabilidad con la spec y registrar los commits de la rama de feature.

## Requerimientos funcionales cubiertos (referencia)

- **FR-001**: El sistema DEBE autenticar a los usuarios con correo y contraseña y entregar un token JWT con su rol y permisos. *(RF-ACC-01 · HU-16)*
- **FR-002**: El sistema DEBE rechazar con un mensaje genérico el ingreso de usuarios no registrados o con contraseña incorrecta. *(RF-ACC-02 · HU-16)*
- **FR-003**: El sistema DEBE bloquear temporalmente un correo tras 5 intentos fallidos en 15 minutos y rechazar cuentas inactivas o bloqueadas. *(RF-ACC-03 · HU-16)*
- **FR-004**: El sistema DEBE dirigir a cada usuario a la página inicial de su rol. *(RF-ACC-04 · HU-16)*
- **FR-005**: El sistema DEBE invalidar el token del usuario al cerrar sesión y redirigirlo a la pantalla de inicio de sesión. *(RF-ACC-05 · HU-17)*
- **FR-006**: El sistema DEBE generar y enviar al correo registrado un enlace de recuperación con código de un solo uso y vigencia de 30 minutos. *(RF-ACC-06 · HU-18)*
- **FR-007**: El sistema DEBE responder con el mismo mensaje exista o no el correo. *(RF-ACC-07 · HU-18)*
- **FR-008**: El sistema DEBE invalidar los enlaces anteriores al generar uno nuevo. *(RF-ACC-08 · HU-18)*
- **FR-009**: El sistema DEBE permitir definir una nueva contraseña con un enlace vigente, exigiendo que la confirmación coincida. *(RF-ACC-09 · HU-19)*
- **FR-010**: El sistema DEBE aplicar la política de complejidad de contraseña (8–50 caracteres, mayúscula, minúscula, número y carácter especial). *(RF-ACC-10 · HU-19)*
- **FR-011**: El sistema DEBE rechazar enlaces vencidos o usados. *(RF-ACC-11 · HU-19)*
- **FR-012**: El sistema DEBE permitir a un visitante registrarse como Cliente con nombre, documento, correo, celular y contraseña. *(RF-ACC-12 · HU-20)*
- **FR-013**: El sistema DEBE crear la ficha de cliente del CRM al registrarse. *(RF-ACC-13 · HU-20)*
- **FR-014**: El sistema DEBE exigir la autorización de tratamiento de datos para crear la cuenta. *(RF-ACC-14 · HU-20)*

## API prevista (referencia de la spec)

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/auth/login` | Iniciar sesión | HU-16 |
| POST | `/api/v1/auth/logout` | Cerrar sesión | HU-17 |
| POST | `/api/v1/auth/recuperar` | Solicitar la recuperación de contraseña | HU-18 |
| POST | `/api/v1/auth/restablecer` | Restablecer la contraseña | HU-19 |
| POST | `/api/v1/auth/registro` | Registrarme como cliente | HU-20 |

## Criterios de éxito

- **SC-001**: El 95 % de los inicios de sesión responde en menos de 2 segundos.
- **SC-002**: Un usuario recupera su contraseña sin ayuda en menos de 5 minutos.

## Commits de la especificación

Commits registrados en la rama de esta especificación (más reciente primero):

| Commit | Descripción |
|---|---|
| `f1257f4` | feat(003): gestion de acceso - JWT login/logout, lockout, password recovery, client registration |
| `d4c01f3` | feat(003-gestion-acceso): gestion de acceso |
| `0cf0428` | chore: configuracion base, documentacion SRS y modulo Open-Meteo |
