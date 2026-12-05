# Tareas — Gestión de acceso

Checklist derivado de `SRS/specs/003-gestion-acceso/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/003-gestion-acceso/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **TokenRecuperacion**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar FR-001: El sistema DEBE autenticar a los usuarios con correo y contraseña y entregar un token JWT con su rol y permisos. *(RF-ACC-01 · HU-16)*
- [ ] Implementar/validar FR-002: El sistema DEBE rechazar con un mensaje genérico el ingreso de usuarios no registrados o con contraseña incorrecta. *(RF-ACC-02 · HU-16)*
- [ ] Implementar/validar FR-003: El sistema DEBE bloquear temporalmente un correo tras 5 intentos fallidos en 15 minutos y rechazar cuentas inactivas o bloqueadas. *(RF-A...
- [ ] Implementar/validar FR-004: El sistema DEBE dirigir a cada usuario a la página inicial de su rol. *(RF-ACC-04 · HU-16)*
- [ ] Implementar/validar FR-005: El sistema DEBE invalidar el token del usuario al cerrar sesión y redirigirlo a la pantalla de inicio de sesión. *(RF-ACC-05 · HU-17)*
- [ ] Implementar/validar FR-006: El sistema DEBE generar y enviar al correo registrado un enlace de recuperación con código de un solo uso y vigencia de 30 minutos. *(RF-...
- [ ] Implementar/validar FR-007: El sistema DEBE responder con el mismo mensaje exista o no el correo. *(RF-ACC-07 · HU-18)*
- [ ] Implementar/validar FR-008: El sistema DEBE invalidar los enlaces anteriores al generar uno nuevo. *(RF-ACC-08 · HU-18)*
- [ ] Implementar/validar FR-009: El sistema DEBE permitir definir una nueva contraseña con un enlace vigente, exigiendo que la confirmación coincida. *(RF-ACC-09 · HU-19)*
- [ ] Implementar/validar FR-010: El sistema DEBE aplicar la política de complejidad de contraseña (8–50 caracteres, mayúscula, minúscula, número y carácter especial). *(R...
- [ ] Implementar/validar FR-011: El sistema DEBE rechazar enlaces vencidos o usados. *(RF-ACC-11 · HU-19)*
- [ ] Implementar/validar FR-012: El sistema DEBE permitir a un visitante registrarse como Cliente con nombre, documento, correo, celular y contraseña. *(RF-ACC-12 · HU-20)*
- [ ] Implementar/validar los requerimientos funcionales restantes (2 adicionales) según la spec.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/003-gestion-acceso/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
