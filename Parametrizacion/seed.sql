-- ============================================================
-- Recordatorio importante:
-- agencia_viajes es el nombre del esquema de base de datos que contiene todas las tablas y relaciones, por lo que este script debe ejecutarse dentro de ese esquema.
-- seed: insert de datos de ejemplo para poblar la base de datos.
-- admin: creación de usuario y asignación de permisos para la administración de datos.
-- El mejor orden para ejectuar los scripts es: primero agencia_viajes.sql, segundo admin.sql y luego seed.sql para rellenar la base de datos.
-- ============================================================


-- Reactivar la validación de claves foráneas y unicidad para que los
-- datos de ejemplo fallen si no respetan el modelo.
SET FOREIGN_KEY_CHECKS = 1;
SET UNIQUE_CHECKS = 1;

-- Roles base + un rol operativo de ejemplo (HU-01)
INSERT INTO `roles` (`id_rol`, `nombre`, `descripcion`, `es_base`, `estado`) VALUES
(1, 'Administrador', 'Acceso total al sistema', 1, 'activo'),
(2, 'Cliente', 'Cliente final que reserva paquetes', 1, 'activo'),
(3, 'Agente de viajes', 'Gestiona clientes, reservas y ventas', 0, 'activo');

-- Un módulo por épica (HU-06 y HU-07)
INSERT INTO `modulos` (`id_modulo`, `nombre`, `ruta`, `estado`) VALUES
(1, 'Roles y permisos', '/roles', 'activo'),
(2, 'Usuarios', '/usuarios', 'activo'),
(3, 'Acceso', '/auth', 'activo'),
(4, 'Paquetes turísticos', '/paquetes', 'activo'),
(5, 'Itinerarios', '/itinerarios', 'activo'),
(6, 'Proveedores', '/proveedores', 'activo'),
(7, 'Contratos', '/contratos', 'activo'),
(8, 'Transporte', '/transportes', 'activo'),
(9, 'Reservas', '/reservas', 'activo'),
(10, 'Notificaciones', '/notificaciones', 'activo'),
(11, 'Ventas y pagos', '/ventas', 'activo'),
(12, 'CRM', '/clientes', 'activo'),
(13, 'Desempeño', '/desempeno', 'activo');

-- Administrador: todos los permisos (RN-01)
INSERT INTO `permisos`
  (`id_rol`, `id_modulo`, `puede_ver`, `puede_crear`, `puede_editar`, `puede_cambiar_estado`, `estado`)
VALUES
(1, 1, 1, 1, 1, 1, 'activo'),
(1, 2, 1, 1, 1, 1, 'activo'),
(1, 3, 1, 1, 1, 1, 'activo'),
(1, 4, 1, 1, 1, 1, 'activo'),
(1, 5, 1, 1, 1, 1, 'activo'),
(1, 6, 1, 1, 1, 1, 'activo'),
(1, 7, 1, 1, 1, 1, 'activo'),
(1, 8, 1, 1, 1, 1, 'activo'),
(1, 9, 1, 1, 1, 1, 'activo'),
(1, 10, 1, 1, 1, 1, 'activo'),
(1, 11, 1, 1, 1, 1, 'activo'),
(1, 12, 1, 1, 1, 1, 'activo'),
(1, 13, 1, 1, 1, 1, 'activo');

-- Cliente: catálogo, sus reservas, sus ventas, su perfil y encuestas
INSERT INTO `permisos`
  (`id_rol`, `id_modulo`, `puede_ver`, `puede_crear`, `puede_editar`, `puede_cambiar_estado`, `estado`)
VALUES
(2, 4, 1, 0, 0, 0, 'activo'),
(2, 3, 1, 1, 1, 0, 'activo'),
(2, 9, 1, 1, 0, 1, 'activo'),
(2, 11, 1, 0, 0, 0, 'activo'),
(2, 12, 1, 0, 1, 0, 'activo'),
(2, 13, 1, 1, 0, 0, 'activo');

-- Agente de viajes: operación comercial
INSERT INTO `permisos`
  (`id_rol`, `id_modulo`, `puede_ver`, `puede_crear`, `puede_editar`, `puede_cambiar_estado`, `estado`)
VALUES
(3, 4, 1, 0, 0, 0, 'activo'),
(3, 3, 1, 1, 1, 0, 'activo'),
(3, 5, 1, 0, 0, 0, 'activo'),
(3, 9, 1, 1, 1, 1, 'activo'),
(3, 10, 1, 0, 0, 0, 'activo'),
(3, 11, 1, 1, 1, 0, 'activo'),
(3, 12, 1, 1, 1, 0, 'activo'),
(3, 13, 1, 0, 0, 0, 'activo');

-- Usuarios demo (HU-09)
INSERT INTO `usuarios`
  (`id_usuario`, `nombre_completo`, `correo`, `contrasena_hash`, `id_rol`, `estado`, `observacion`, `ultimo_acceso`)
VALUES
(1, 'Administrador Principal', 'admin@tourmanager.com',
 '$2b$12$lfFzYQ4EV2KGG2urkkUft.cAzqIQIswnv9a4OR8VtFgHvTuDiGjlm',
 1, 'activo', NULL, '2027-01-05 08:00:00'),
(2, 'Agente de Viajes', 'agente@tourmanager.com',
 '$2b$12$lfFzYQ4EV2KGG2urkkUft.cAzqIQIswnv9a4OR8VtFgHvTuDiGjlm',
 3, 'activo', NULL, '2027-01-06 09:30:00'),
(3, 'Cliente Demo', 'cliente@tourmanager.com',
 '$2b$12$lfFzYQ4EV2KGG2urkkUft.cAzqIQIswnv9a4OR8VtFgHvTuDiGjlm',
 2, 'activo', NULL, '2027-01-07 10:15:00');

-- Proveedores (HU-36)
INSERT INTO `proveedores`
  (`id_proveedor`, `nombre`, `nit`, `tipo`, `rnt`, `contacto_nombre`, `telefono`, `correo`, `direccion`, `ciudad`, `estado`)
VALUES
(1, 'Hotel Las Américas', '900123456-7', 'hotel', 'RNT-12345', 'Laura Gómez', '3001000001', 'laura@hotelamericas.com', 'Calle 10 # 12-01', 'Cartagena', 'activo'),
(2, 'Andes Air', '900234567-8', 'aerolinea', 'RNT-23456', 'Carlos Ruiz', '3001000002', 'carlos@andesair.com', 'Carrera 5 # 20-02', 'Bogotá', 'activo'),
(3, 'Transportes Sabaneta SAS', '900345678-9', 'transporte', 'RNT-34567', 'Marta León', '3001000003', 'marta@transportessabaneta.com', 'Calle 18 # 3-10', 'Sabaneta', 'activo'),
(4, 'Sabores del Caribe', '900456789-0', 'otro', NULL, 'Diego Pérez', '3001000004', 'diego@saboresdelcaribe.com', 'Carrera 7 # 22-04', 'Cartagena', 'activo'),
(5, 'Guías de Antioquia', '900567890-1', 'guia', 'RNT-56789', 'Ana Torres', '3001000005', 'ana@guiasdeantioquia.com', 'Calle 9 # 8-05', 'Medellín', 'activo'),
(6, 'Hotel Mirador del Café', '900678901-2', 'hotel', 'RNT-67890', 'Sofía Castro', '3001000006', 'sofia@miradordelcafe.com', 'Calle 5 # 4-20', 'Salento', 'activo'),
(7, 'Hotel San Andrés Paradise', '900789012-3', 'hotel', 'RNT-78901', 'Paula Ríos', '3001000007', 'paula@sanandresparadise.com', 'Avenida Colombia # 1-10', 'San Andrés', 'activo');

-- Servicios del catálogo de proveedores (HU-40)
INSERT INTO `servicios_proveedor`
  (`id_servicio_proveedor`, `id_proveedor`, `nombre`, `tipo`, `tarifa`, `unidad`, `estado`)
VALUES
(1, 1, 'Habitación doble', 'hotel', 300000.00, 'noche', 'activo'),
(2, 1, 'Suite familiar', 'hotel', 450000.00, 'noche', 'activo'),
(3, 2, 'Vuelo Bogotá - Cartagena', 'vuelo', 450000.00, 'persona', 'activo'),
(4, 3, 'Buseta TSX123', 'traslado', 380000.00, 'servicio', 'activo'),
(5, 3, 'Van turística', 'traslado', 420000.00, 'servicio', 'activo'),
(6, 4, 'Cena caribeña', 'alimentacion', 95000.00, 'persona', 'activo'),
(7, 5, 'Guía histórico', 'actividad', 180000.00, 'servicio', 'activo'),
(8, 5, 'Senderismo guiado', 'actividad', 160000.00, 'persona', 'activo'),
(9, 6, 'Habitación cafetera', 'hotel', 280000.00, 'noche', 'activo'),
(10, 7, 'Habitación frente al mar', 'hotel', 320000.00, 'noche', 'activo');

-- Contratos (HU-41)
INSERT INTO `contratos`
  (`id_contrato`, `codigo`, `id_proveedor`, `fecha_inicio`, `fecha_fin`, `condiciones`, `valor_pactado`, `documento_url`, `estado`)
VALUES
(1, 'CT-2027-001', 1, '2027-01-01', '2027-12-31', 'Tarifas preferenciales para alojamiento y desayuno.', 95000000.00, '/docs/contratos/CT-2027-001.pdf', 'en_ejecucion'),
(2, 'CT-2027-002', 2, '2027-01-01', '2027-12-31', 'Tarifas fijas para rutas nacionales.', 120000000.00, '/docs/contratos/CT-2027-002.pdf', 'en_ejecucion'),
(3, 'CT-2027-003', 3, '2027-01-01', '2027-12-31', 'Disponibilidad de flota para grupos.', 80000000.00, '/docs/contratos/CT-2027-003.pdf', 'en_ejecucion'),
(4, 'CT-2027-004', 4, '2027-01-01', '2027-12-31', 'Menús y logística de alimentación.', 65000000.00, '/docs/contratos/CT-2027-004.pdf', 'en_ejecucion'),
(5, 'CT-2027-005', 5, '2027-01-01', '2027-12-31', 'Guías certificados por jornada.', 45000000.00, '/docs/contratos/CT-2027-005.pdf', 'en_ejecucion'),
(6, 'CT-2027-006', 6, '2027-01-01', '2027-12-31', 'Alojamiento y desayuno para grupos.', 45000000.00, '/docs/contratos/CT-2027-006.pdf', 'en_ejecucion'),
(7, 'CT-2027-007', 7, '2027-01-01', '2027-12-31', 'Alojamiento frente al mar.', 60000000.00, '/docs/contratos/CT-2027-007.pdf', 'en_ejecucion');

-- Otrosíes (HU-43)
INSERT INTO `otrosies`
  (`id_otrosi`, `id_contrato`, `numero`, `fecha`, `descripcion`, `nueva_fecha_fin`, `documento_url`)
VALUES
(1, 1, 1, '2027-06-01', 'Ampliación de cupos y tarifa especial para temporada alta.', '2028-06-30', '/docs/otrosies/OT-001.pdf'),
(2, 3, 1, '2027-07-15', 'Inclusión de nueva buseta para rutas urbanas.', '2028-06-30', '/docs/otrosies/OT-002.pdf');

-- Clientes (HU-66). El cliente 1 está vinculado al usuario 3.
INSERT INTO `clientes`
  (`id_cliente`, `id_usuario`, `tipo_documento`, `numero_documento`, `nombre_completo`, `correo`, `celular`, `fecha_nacimiento`, `ciudad`, `preferencias`, `acepta_tratamiento_datos`, `fecha_aceptacion`)
VALUES
(1, 3, 'CC', '10000001', 'Cliente Demo', 'cliente@tourmanager.com', '3102000003', '1990-05-14', 'Sabaneta', 'Playas y gastronomía', 1, '2027-01-01 09:00:00'),
(2, NULL, 'CC', '10000002', 'María González', 'maria.gonzalez@example.com', '3102000004', '1988-08-22', 'Medellín', 'Turismo cultural', 1, '2027-01-02 10:00:00'),
(3, NULL, 'CE', '10000003', 'Carlos Rodríguez', 'carlos.rodriguez@example.com', '3102000005', '1992-11-30', 'Bogotá', 'Aventura y naturaleza', 1, '2027-01-03 11:00:00'),
(4, NULL, 'PAS', '10000004', 'Ana Torres', 'ana.torres@example.com', '3102000006', '1985-03-09', 'Cali', 'Viajes internacionales', 1, '2027-01-04 12:00:00');

-- Interacciones CRM (HU-63)
INSERT INTO `interacciones`
  (`id_interaccion`, `id_cliente`, `id_usuario`, `tipo`, `descripcion`, `resultado`, `fecha_hora`)
VALUES
(1, 1, 2, 'llamada', 'Consulta sobre el paquete Cartagena Histórica.', 'Interesado', '2027-01-03 09:00:00'),
(2, 2, 2, 'correo', 'Envío de cotización para el Eje Cafetero.', 'Cotización enviada', '2027-01-04 10:30:00'),
(3, 3, 2, 'whatsapp', 'Solicitud de información sobre San Andrés.', 'Información enviada', '2027-01-05 11:00:00'),
(4, 4, 1, 'reunion', 'Planeación de viaje internacional.', 'Propuesta enviada', '2027-01-06 15:00:00'),
(5, 3, 2, 'encuesta', 'Envío de encuesta de satisfacción posterior al viaje.', 'Enviada', '2027-01-15 09:00:00');

-- Categorías de interés (HU-64)
INSERT INTO `categorias_interes` (`id_categoria`, `nombre`) VALUES
(1, 'Caribe'),
(2, 'Aventura'),
(3, 'Familiar'),
(4, 'Cultural'),
(5, 'Internacional');

-- Clasificación de clientes (HU-64)
INSERT INTO `cliente_categorias` (`id_cliente`, `id_categoria`) VALUES
(1, 1), (1, 3),
(2, 1), (2, 4),
(3, 2), (3, 3),
(4, 4), (4, 5);

-- Destinos canónicos para el clima (Open-Meteo)
INSERT INTO `destinos`
  (`id_destino`, `nombre`, `pais`, `latitud`, `longitud`, `zona_horaria`)
VALUES
(1, 'Cartagena', 'Colombia', 10.391049, -75.479426, 'America/Bogota'),
(2, 'Salento', 'Colombia', 4.637400, -75.570600, 'America/Bogota'),
(3, 'San Andrés', 'Colombia', 12.584700, -81.700600, 'America/Bogota'),
(4, 'Medellín', 'Colombia', 6.244200, -75.581200, 'America/Bogota');

-- Paquetes turísticos (HU-21)
INSERT INTO `paquetes_turisticos`
  (`id_paquete`, `nombre`, `descripcion`, `destino_principal`, `tipo_destino`, `precio_base`, `fecha_inicio`, `fecha_fin`, `capacidad_maxima`, `estado`, `id_destino`, `latitud`, `longitud`, `zona_horaria`)
VALUES
(1, 'Cartagena Histórica', 'Centro histórico, playas y gastronomía caribeña.', 'Cartagena', 'nacional', 1450000.00, '2027-01-10', '2027-01-13', 30, 'publicado', 1, 10.391049, -75.479426, 'America/Bogota'),
(2, 'Eje Cafetero', 'Fincas cafeteras, Salento y Valle del Cocora.', 'Salento', 'nacional', 1250000.00, '2027-02-05', '2027-02-08', 20, 'publicado', 2, 4.637400, -75.570600, 'America/Bogota'),
(3, 'San Andrés Caribe', 'Playas, arrecifes y paseo de bahía.', 'San Andrés', 'nacional', 1850000.00, '2027-03-01', '2027-03-04', 25, 'publicado', 3, 12.584700, -81.700600, 'America/Bogota'),
(4, 'Medellín Cultural', 'Museos, Comuna 13 y Monserrate.', 'Medellín', 'nacional', 980000.00, '2027-04-10', '2027-04-12', 15, 'borrador', 4, 6.244200, -75.581200, 'America/Bogota');

-- Servicios incluidos en cada paquete (HU-27)
INSERT INTO `servicios_paquete`
  (`id_servicio_paquete`, `id_paquete`, `tipo`, `id_servicio_proveedor`, `descripcion`, `precio_incluido`)
VALUES
(1, 1, 'hotel', 1, 'Habitación doble por 4 noches', 1200000.00),
(2, 1, 'vuelo', 3, 'Vuelo ida y regreso', 450000.00),
(3, 1, 'alimentacion', 6, 'Cena de bienvenida', 95000.00),
(4, 2, 'hotel', 9, 'Habitación cafetera por 4 noches', 1120000.00),
(5, 2, 'actividad', 8, 'Caminata guiada por el Cocora', 160000.00),
(6, 2, 'traslado', 4, 'Buseta ida y regreso', 380000.00),
(7, 3, 'hotel', 10, 'Habitación frente al mar por 4 noches', 1280000.00),
(8, 3, 'actividad', 7, 'Tour guiado por la isla', 180000.00),
(9, 3, 'traslado', 5, 'Van turística', 420000.00),
(10, 4, 'hotel', 2, 'Suite familiar por 3 noches', 1350000.00),
(11, 4, 'actividad', 7, 'Recorrido cultural guiado', 180000.00);

-- Itinerarios (HU-29)
INSERT INTO `itinerarios`
  (`id_itinerario`, `id_paquete`, `nombre`, `descripcion`, `tipo`, `fecha_inicio`, `fecha_fin`, `precio_persona`, `estado`)
VALUES
(1, 1, 'Cartagena en 4 días', 'Centro histórico, playas y Castillo San Felipe.', 'cultural', '2027-01-10', '2027-01-13', 1450000.00, 'activo'),
(2, 2, 'Café y montaña', 'Finca cafetera, Salento y Valle del Cocora.', 'aventura', '2027-02-05', '2027-02-08', 1250000.00, 'activo'),
(3, 3, 'San Andrés y el mar', 'Playas, arrecifes y paseo de bahía.', 'familiar', '2027-03-01', '2027-03-04', 1850000.00, 'activo'),
(4, 4, 'Medellín cultural', 'Museos, Comuna 13 y Monserrate.', 'cultural', '2027-04-10', '2027-04-12', 980000.00, 'borrador');

-- Actividades programadas día a día (HU-35)
INSERT INTO `actividades_itinerario`
  (`id_actividad_itinerario`, `id_itinerario`, `dia`, `hora_inicio`, `hora_fin`, `actividad`, `lugar`, `id_servicio_proveedor`)
VALUES
(1, 1, 1, '09:00:00', '12:00:00', 'City tour histórico', 'Centro histórico', 7),
(2, 1, 2, '08:00:00', '17:00:00', 'Día de playa', 'Playa Blanca', NULL),
(3, 1, 3, '09:00:00', '13:00:00', 'Visita al Castillo San Felipe', 'Castillo San Felipe', 7),
(4, 1, 4, '08:00:00', '10:00:00', 'Traslado al aeropuerto', 'Aeropuerto Rafael Núñez', NULL),
(5, 2, 1, '08:00:00', '17:00:00', 'Visita a finca cafetera', 'Salento', 7),
(6, 2, 2, '09:00:00', '12:00:00', 'Taller de catación', 'Finca El Mirador', 7),
(7, 2, 3, '08:00:00', '16:00:00', 'Caminata en el Cocora', 'Valle del Cocora', 8),
(8, 2, 4, '09:00:00', '11:00:00', 'Traslado al aeropuerto', 'Aeropuerto Matecaña', NULL),
(9, 3, 1, '10:00:00', '12:00:00', 'Check-in y paseo', 'Hotel San Andrés Paradise', NULL),
(10, 3, 2, '08:00:00', '16:00:00', 'Tour a la isla', 'Johnny Cay', 7),
(11, 3, 3, '09:00:00', '12:00:00', 'Buceo en arrecife', 'Arrecife de San Andrés', NULL),
(12, 3, 4, '08:00:00', '10:00:00', 'Traslado al aeropuerto', 'Aeropuerto Gustavo Rojas Pinilla', NULL),
(13, 4, 1, '09:00:00', '17:00:00', 'Museos y plazas', 'Centro de Medellín', 7),
(14, 4, 2, '10:00:00', '18:00:00', 'Recorrido por la Comuna 13', 'Comuna 13', NULL),
(15, 4, 3, '08:00:00', '12:00:00', 'Ascenso a Monserrate', 'Monserrate', NULL);

-- Transportes (HU-45)
INSERT INTO `transportes`
  (`id_transporte`, `id_proveedor`, `tipo_vehiculo`, `placa_o_codigo`, `capacidad`, `disponibilidad`, `estado`)
VALUES
(1, 3, 'buseta', 'TSX123', 19, 'disponible', 'activo'),
(2, 3, 'bus', 'BUS456', 40, 'disponible', 'activo'),
(3, 2, 'avion', 'AIR001', 180, 'disponible', 'activo'),
(4, 3, 'van', 'VAN789', 12, 'mantenimiento', 'activo'),
(5, 2, 'avion', 'AIR002', 220, 'disponible', 'activo'),
(6, 3, 'buseta', 'TSX456', 19, 'disponible', 'activo');

-- Programaciones de transporte por paquete (HU-49)
INSERT INTO `programaciones_transporte`
  (`id_programacion`, `id_transporte`, `id_paquete`, `fecha_hora_salida`, `punto_encuentro`, `fecha_hora_regreso`, `cupos_asignados`)
VALUES
(1, 1, 2, '2027-02-05 05:00:00', 'Parque de Sabaneta', '2027-02-08 20:00:00', 19),
(2, 2, 1, '2027-01-10 06:00:00', 'Terminal del Sur', '2027-01-13 22:00:00', 30),
(3, 3, 3, '2027-03-01 07:00:00', 'Aeropuerto José María Córdova', '2027-03-04 18:00:00', 25),
(4, 1, 1, '2027-01-10 04:00:00', 'Parque de Sabaneta', '2027-01-13 21:00:00', 19),
(5, 5, 4, '2027-04-10 08:00:00', 'Aeropuerto José María Córdova', '2027-04-12 18:00:00', 15);

-- Reservas (HU-50)
INSERT INTO `reservas`
  (`id_reserva`, `codigo`, `id_cliente`, `id_paquete`, `id_programacion`, `id_usuario`, `valor_total`, `estado`, `documentacion_completa`, `motivo_cancelacion`)
VALUES
(1, 'RV-2027-0001', 1, 1, 2, 2, 2900000.00, 'confirmada', 1, NULL),
(2, 'RV-2027-0002', 2, 2, 1, 2, 3750000.00, 'confirmada', 1, NULL),
(3, 'RV-2027-0003', 3, 3, 3, 2, 3700000.00, 'pendiente', 0, NULL),
(4, 'RV-2027-0004', 4, 1, 4, 1, 1450000.00, 'cancelada', 1, 'Cambio de planes'),
(5, 'RV-2027-0005', 2, 1, 2, 2, 1450000.00, 'finalizada', 1, NULL),
(6, 'RV-2027-0006', 1, 3, 3, 2, 3700000.00, 'confirmada', 1, NULL),
(7, 'RV-2027-0007', 3, 1, 2, 2, 1450000.00, 'finalizada', 1, NULL);

-- Pasajeros (HU-50)
INSERT INTO `pasajeros`
  (`id_pasajero`, `id_reserva`, `nombre_completo`, `tipo_documento`, `numero_documento`, `fecha_nacimiento`, `telefono`, `es_principal`)
VALUES
(1, 1, 'Cliente Demo', 'CC', '10000001', '1990-05-14', '3102000003', 1),
(2, 1, 'Luis Demo', 'CC', '10000011', '1991-02-18', '3102000011', 0),
(3, 2, 'María González', 'CC', '10000002', '1988-08-22', '3102000004', 1),
(4, 2, 'Pedro González', 'CC', '10000012', '1986-06-12', '3102000012', 0),
(5, 2, 'Ana González', 'TI', '10000013', '2012-09-30', NULL, 0),
(6, 3, 'Carlos Rodríguez', 'CE', '10000003', '1992-11-30', '3102000005', 1),
(7, 3, 'Sofía Rodríguez', 'CC', '10000014', '1994-04-25', '3102000014', 0),
(8, 4, 'Ana Torres', 'PAS', '10000004', '1985-03-09', '3102000006', 1),
(9, 5, 'María González', 'CC', '10000002', '1988-08-22', '3102000004', 1),
(10, 6, 'Cliente Demo', 'CC', '10000001', '1990-05-14', '3102000003', 1),
(11, 6, 'Luis Demo', 'CC', '10000011', '1991-02-18', '3102000011', 0),
(12, 7, 'Carlos Rodríguez', 'CE', '10000003', '1992-11-30', '3102000005', 1);

-- Ventas (HU-59)
INSERT INTO `ventas`
  (`id_venta`, `id_reserva`, `id_usuario`, `monto`, `saldo`, `fecha_venta`, `estado`, `motivo_anulacion`, `reembolso_pendiente`)
VALUES
(1, 1, 2, 2900000.00, 0.00, '2027-01-05 10:00:00', 'pagada', NULL, 0.00),
(2, 2, 2, 3750000.00, 1750000.00, '2027-01-06 11:00:00', 'pendiente', NULL, 0.00),
(3, 5, 1, 1450000.00, 0.00, '2027-01-08 12:00:00', 'pagada', NULL, 0.00),
(4, 6, 2, 3700000.00, 2700000.00, '2027-01-09 13:00:00', 'pendiente', NULL, 0.00),
(5, 4, 1, 1450000.00, 0.00, '2027-01-04 09:00:00', 'anulada', 'Reserva cancelada', 1450000.00),
(6, 7, 2, 1450000.00, 0.00, '2027-01-10 14:00:00', 'pagada', NULL, 0.00);

-- Pagos y abonos (HU-60)
INSERT INTO `pagos`
  (`id_pago`, `id_venta`, `metodo`, `valor`, `referencia`, `resultado`, `motivo_rechazo`, `comprobante_numero`, `fecha`)
VALUES
(1, 1, 'tarjeta', 2900000.00, 'TX-001', 'aprobado', NULL, 'REC-0001', '2027-01-05 10:05:00'),
(2, 2, 'transferencia', 2000000.00, 'TR-002', 'aprobado', NULL, 'REC-0002', '2027-01-06 11:10:00'),
(3, 3, 'efectivo', 1450000.00, NULL, 'aprobado', NULL, 'REC-0003', '2027-01-08 12:05:00'),
(4, 2, 'tarjeta', 500000.00, 'TX-004', 'rechazado', 'Fondos insuficientes', NULL, '2027-01-06 11:30:00'),
(5, 5, 'transferencia', 1450000.00, 'TR-005', 'aprobado', NULL, 'REC-0005', '2027-01-04 09:10:00'),
(6, 4, 'efectivo', 1000000.00, NULL, 'aprobado', NULL, 'REC-0006', '2027-01-09 13:10:00'),
(7, 6, 'transferencia', 1450000.00, 'TR-007', 'aprobado', NULL, 'REC-0007', '2027-01-10 14:05:00');

-- PQR (HU-67 y HU-68)
INSERT INTO `pqr`
  (`id_pqr`, `radicado`, `id_cliente`, `tipo`, `id_reserva`, `descripcion`, `estado`, `respuesta`, `fecha_radicacion`, `fecha_respuesta`)
VALUES
(1, 'PQR-2027-0001', 2, 'reclamo', 2, 'El transporte asignado no llegó a la hora indicada.', 'radicada', NULL, '2027-01-08 08:00:00', NULL),
(2, 'PQR-2027-0002', 1, 'sugerencia', NULL, 'Sugiero incluir más opciones vegetarianas en las cenas.', 'respondida', 'Gracias por la sugerencia; se trasladó al área de operaciones.', '2027-01-02 09:00:00', '2027-01-03 10:00:00'),
(3, 'PQR-2027-0003', 2, 'peticion', 5, 'Solicito copia del comprobante de pago del viaje.', 'cerrada', 'Comprobante enviado al correo registrado.', '2027-01-16 11:00:00', '2027-01-17 09:30:00');

-- Configuración global de notificaciones (HU-55)
INSERT INTO `configuracion_notificaciones` (`id_configuracion`, `notificaciones_globales`) VALUES
(1, 1);

-- Plantillas de notificación (HU-55)
INSERT INTO `plantillas_notificacion` (`id_plantilla`, `tipo`, `asunto`, `cuerpo_html`, `activa`) VALUES
(1, 'confirmacion', 'Confirmación de tu reserva {codigo_reserva}',
 '<p>Hola {nombre_cliente}, tu reserva {codigo_reserva} para {paquete} fue confirmada.</p><p>Fecha de viaje: {fecha_viaje}.</p>', 1),
(2, 'recordatorio', 'Tu viaje está cerca, {nombre_cliente}',
 '<p>Tu viaje {codigo_reserva} comienza el {fecha_viaje}. Adjuntamos el itinerario y la documentación requerida.</p>', 1),
(3, 'cambio', 'Cambios en tu reserva {codigo_reserva}',
 '<p>Hola {nombre_cliente}, tu reserva {codigo_reserva} tuvo cambios. Revisa los nuevos horarios y políticas.</p>', 1),
(4, 'cancelacion', 'Cancelación de tu reserva {codigo_reserva}',
 '<p>Hola {nombre_cliente}, tu reserva {codigo_reserva} fue cancelada. Aplicaremos la política de cancelación vigente.</p>', 1);

-- Registro de envíos (HU-56 a HU-58)
INSERT INTO `envios_notificacion`
  (`id_envio`, `id_plantilla`, `id_reserva`, `destinatario`, `fecha`, `estado`, `error`, `intentos`)
VALUES
(1, 1, 1, 'cliente@tourmanager.com', '2027-01-05 10:06:00', 'exito', NULL, 1),
(2, 1, 2, 'maria.gonzalez@example.com', '2027-01-06 11:11:00', 'exito', NULL, 1),
(3, 2, 1, 'cliente@tourmanager.com', '2027-01-08 05:00:00', 'exito', NULL, 1),
(4, 4, 4, 'ana.torres@example.com', '2027-01-04 09:15:00', 'fallo', 'SMTP timeout', 3),
(5, 1, 5, 'maria.gonzalez@example.com', '2027-01-08 12:06:00', 'exito', NULL, 1),
(6, 1, 6, 'cliente@tourmanager.com', '2027-01-09 13:06:00', 'exito', NULL, 1);

-- Encuestas de satisfacción (HU-69 y HU-70)
INSERT INTO `encuestas`
  (`id_encuesta`, `id_reserva`, `id_cliente`, `anonima`, `calificacion_general`, `calificacion_transporte`, `calificacion_alojamiento`, `calificacion_itinerario`, `comentario`, `categoria`, `fecha`)
VALUES
(1, 5, 2, 0, 5, 4, 5, 5, 'Excelente experiencia; el guía fue muy claro.', 'puntualidad', '2027-01-15 09:30:00'),
(2, 7, NULL, 1, 4, 4, 4, 5, 'Muy buen viaje, aunque el transporte tardó un poco.', 'alojamiento', '2027-01-15 10:00:00');

-- Informe personalizado (HU-71)
INSERT INTO `informes_desempeno`
  (`id_informe`, `titulo`, `periodo_inicio`, `periodo_fin`, `metricas`, `recomendaciones`, `id_usuario`, `fecha_generacion`)
VALUES
(1, 'Informe mensual de desempeño - enero 2027', '2027-01-01', '2027-01-31',
 JSON_OBJECT(
   'reservas', 7,
   'ingresos', 8800000,
   'ocupacion', 0.10,
   'calificacion_promedio', 4.5,
   'uso_transporte', 6
 ),
 'Reforzar la puntualidad del transporte y ampliar la oferta de cenas vegetarianas.',
 1, '2027-02-01 08:00:00');

-- Envío del informe (HU-71)
INSERT INTO `informes_envio` (`id_envio_informe`, `id_informe`, `correo`, `fecha_envio`, `estado`, `error`) VALUES
(1, 1, 'gerencia@tourmanager.com', '2027-02-01 08:05:00', 'exito', NULL),
(2, 1, 'operaciones@tourmanager.com', '2027-02-01 08:06:00', 'fallo', 'Buzón lleno');

-- Alertas de contratos (HU-44)
INSERT INTO `alertas_contrato`
  (`id_alerta`, `id_contrato`, `tipo`, `mensaje`, `fecha_alerta`, `enviada`, `leida`)
VALUES
(1, 1, 'por_vencer', 'El contrato CT-2027-001 vence en 30 días.', '2027-12-01 06:00:00', 0, 0),
(2, 2, 'vencido', 'El contrato CT-2027-002 está vencido y tiene servicios en paquetes publicados.', '2028-01-01 06:00:00', 1, 0);

-- Bitácora de ejemplo (transversal)
INSERT INTO `bitacora`
  (`id_bitacora`, `id_usuario`, `tabla_afectada`, `id_registro`, `accion`, `descripcion`, `fecha_hora`)
VALUES
(1, 1, 'usuarios', 1, 'CREATE', 'Creación del usuario administrador.', '2027-01-01 08:00:00'),
(2, 2, 'reservas', 1, 'CREATE', 'Registro de la reserva RV-2027-0001.', '2027-01-05 09:55:00'),
(3, 1, 'ventas', 1, 'CREATE', 'Registro de la venta de la reserva RV-2027-0001.', '2027-01-05 10:00:00'),
(4, 3, 'auth', NULL, 'LOGIN', 'Inicio de sesión del cliente.', '2027-01-07 10:15:00'),
(5, 1, 'contratos', 1, 'UPDATE', 'Actualización de condiciones del contrato CT-2027-001.', '2027-01-07 16:00:00');
