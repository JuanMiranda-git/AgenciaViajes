# Tareas — Clima con Open-Meteo

Checklist derivado de `SRS/specs/014-open-meteo/plan.md`. Marcar cada ítem al completarlo.

## 1. Preparación y alineación

- [ ] Revisar la especificación `SRS/specs/014-open-meteo/spec.md` y sus criterios de aceptación.
- [ ] Confirmar dependencias con otros módulos y el orden de implementación.
- [ ] Definir el contrato de API (rutas, métodos, payloads, códigos de respuesta y errores).

## 2. Datos y modelo

- [ ] Definir/validar el modelo y restricciones de **Destino**.
- [ ] Definir/validar el modelo y restricciones de **PaqueteTuristico (extensión)**.
- [ ] Definir/validar el modelo y restricciones de **Itinerario / ActividadItinerario**.
- [ ] Definir/validar el modelo y restricciones de **PronosticoClima**.
- [ ] Definir/validar el modelo y restricciones de **UbicacionClima**.
- [ ] Definir/validar el modelo y restricciones de **DiaClima**.
- [ ] Definir/validar el modelo y restricciones de **EntradaCache**.
- [ ] Definir/validar el modelo y restricciones de **ErrorClima**.
- [ ] Verificar claves foráneas, unicidad, valores por defecto e índices necesarios.
- [ ] Preparar/validar datos semilla para pruebas.

## 3. Implementación backend

- [ ] Crear/ajustar el modelo (consultas SQL parametrizadas).
- [ ] Crear/ajustar el servicio con las reglas de negocio de la spec.
- [ ] Crear/ajustar el controlador (validación de entrada y formato de respuesta).
- [ ] Crear/ajustar las rutas y montarlas en `BACKEND/src/config/app.js` bajo `/api/v1`.
- [ ] Aplicar autenticación/autorización según corresponda.

## 4. Reglas de negocio

- [ ] Implementar/validar RF-CLI-01: consulta por latitud/longitud con validación de coordenadas y rango.
- [ ] Implementar/validar RF-CLI-02: consulta de clima por paquete turístico (destino/legacy).
- [ ] Implementar/validar RF-CLI-03: consulta de clima por itinerario y paradas.
- [ ] Implementar/validar RF-CLI-04: soporte multi-ubicación y límite de ubicaciones.
- [ ] Implementar/validar RF-CLI-05: horizonte de pronóstico (available/partial/unavailable).
- [ ] Implementar/validar RF-CLI-06: caché, TTL, stale y refresh.
- [ ] Implementar/validar RF-CLI-07: degradación segura ante fallos del proveedor (fallback/unavailable).
- [ ] Implementar/validar RF-CLI-08: mapeo WMO, notices y recomendaciones.
- [ ] Implementar/validar RF-CLI-09: compatibilidad del CRUD de paquetes con destino/coordenadas.
- [ ] Implementar/validar RF-CLI-10: migración/atribución/licencia Open-Meteo.

## 5. Pruebas

- [ ] Probar endpoints con casos felices (Postman/curl).
- [ ] Probar validaciones y casos de error (400/401/403/404/409/422 según aplique).
- [ ] Verificar respuestas con formato `{ ok, data, meta/error }`.
- [ ] Registrar resultados en `Pruebas/specs/014-open-meteo/` (JSON por API, método y fecha).

## 6. Documentación y cierre

- [ ] Actualizar documentación de endpoints/README si aplica.
- [ ] Verificar que las rutas estén conectadas en `BACKEND/src/config/app.js`.
- [ ] Confirmar commits de la rama de feature y trazabilidad con la spec.
