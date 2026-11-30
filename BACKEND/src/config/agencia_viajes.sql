-- ============================================================
-- Base de datos: tourmanager
-- Sistema de Gestión de Operaciones Turísticas
-- Script reestructurado a partir de:
--   SRS/historias-usuario-Agencia_Viajes.md (73 HU, 13 épicas)
--   SRS/SRS-Agencia_Viajes-v2.0.md §6.1 (modelo lógico de datos)
-- ============================================================

SET @OLD_UNIQUE_CHECKS = @@UNIQUE_CHECKS, UNIQUE_CHECKS = 0;
SET @OLD_FOREIGN_KEY_CHECKS = @@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS = 0;
SET @OLD_SQL_MODE = @@SQL_MODE, SQL_MODE = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

SET NAMES utf8mb4;

-- -----------------------------------------------------
-- Schema tourmanager
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `agencia_viajes`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE `agencia_viajes`;

-- ============================================================
-- ÉPICA 1 — ROLES Y PERMISOS (HU-01 a HU-08)
-- ============================================================

-- -----------------------------------------------------
-- Table `roles`
-- HU-01 a HU-05: nombre único, descripción, estado,
-- rol base protegido (Administrador y Cliente).
-- -----------------------------------------------------
CREATE TABLE `roles` (
  `id_rol` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(80) NOT NULL,
  `descripcion` VARCHAR(250) NULL DEFAULT NULL,
  `es_base` TINYINT(1) NOT NULL DEFAULT 0,
  `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_rol`),
  UNIQUE INDEX `uq_roles_nombre` (`nombre` ASC)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `modulos`
-- Catálogo fijo de módulos del sistema (una fila por épica).
-- HU-06, HU-07 y HU-08.
-- -----------------------------------------------------
CREATE TABLE `modulos` (
  `id_modulo` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(60) NOT NULL,
  `ruta` VARCHAR(60) NOT NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_modulo`),
  UNIQUE INDEX `uq_modulos_nombre` (`nombre` ASC),
  UNIQUE INDEX `uq_modulos_ruta` (`ruta` ASC)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `permisos`
-- Reemplaza a `roles_modulos`. Añade los cuatro permisos
-- exigidos por HU-06: ver, crear, editar y cambiar estado.
-- -----------------------------------------------------
CREATE TABLE `permisos` (
  `id_permiso` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_rol` INT UNSIGNED NOT NULL,
  `id_modulo` INT UNSIGNED NOT NULL,
  `puede_ver` TINYINT(1) NOT NULL DEFAULT 0,
  `puede_crear` TINYINT(1) NOT NULL DEFAULT 0,
  `puede_editar` TINYINT(1) NOT NULL DEFAULT 0,
  `puede_cambiar_estado` TINYINT(1) NOT NULL DEFAULT 0,
  `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_permiso`),
  UNIQUE INDEX `uq_permisos_rol_modulo` (`id_rol` ASC, `id_modulo` ASC),
  INDEX `idx_permisos_modulo` (`id_modulo` ASC),
  CONSTRAINT `fk_permisos_rol`
    FOREIGN KEY (`id_rol`)
    REFERENCES `roles` (`id_rol`)
    ON DELETE CASCADE,
  CONSTRAINT `fk_permisos_modulo`
    FOREIGN KEY (`id_modulo`)
    REFERENCES `modulos` (`id_modulo`)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 2 — GESTIÓN DE USUARIOS (HU-09 a HU-15)
-- ============================================================

-- -----------------------------------------------------
-- Table `usuarios`
-- HU-09 a HU-14: correo único y no editable, rol, estado,
-- observación del cambio de estado y último acceso.
-- Los campos de intentos/bloqueo soportan HU-16 (5 intentos).
-- -----------------------------------------------------
CREATE TABLE `usuarios` (
  `id_usuario` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre_completo` VARCHAR(100) NOT NULL,
  `correo` VARCHAR(100) NOT NULL,
  `contrasena_hash` VARCHAR(255) NOT NULL COMMENT 'Hash bcrypt; nunca texto plano (RNF-SEG-03)',
  `id_rol` INT UNSIGNED NOT NULL,
  `estado` ENUM('activo', 'inactivo', 'bloqueado') NOT NULL DEFAULT 'activo',
  `observacion` VARCHAR(100) NULL DEFAULT NULL COMMENT 'Motivo del último cambio de estado (HU-14)',
  `ultimo_acceso` DATETIME NULL DEFAULT NULL,
  `intentos_fallidos` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Bloqueo tras 5 intentos (HU-16)',
  `bloqueado_hasta` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_usuario`),
  UNIQUE INDEX `uq_usuarios_correo` (`correo` ASC),
  INDEX `idx_usuarios_rol` (`id_rol` ASC),
  CONSTRAINT `fk_usuarios_rol`
    FOREIGN KEY (`id_rol`)
    REFERENCES `roles` (`id_rol`)
    ON DELETE RESTRICT
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 3 — GESTIÓN DE ACCESO (HU-16 a HU-20)
-- ============================================================

-- -----------------------------------------------------
-- Table `tokens_recuperacion`
-- HU-18 y HU-19: enlace de un solo uso, vigencia de 30 min,
-- invalidación del enlace anterior.
-- -----------------------------------------------------
CREATE TABLE `tokens_recuperacion` (
  `id_token` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` INT UNSIGNED NOT NULL,
  `token_hash` VARCHAR(255) NOT NULL,
  `expira_en` DATETIME NOT NULL,
  `usado` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_token`),
  UNIQUE INDEX `uq_tokens_recuperacion_hash` (`token_hash` ASC),
  INDEX `idx_tokens_recuperacion_usuario` (`id_usuario` ASC, `usado` ASC),
  CONSTRAINT `fk_tokens_recuperacion_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `tokens_revocados`
-- HU-17: el token anterior deja de ser válido al cerrar sesión.
-- -----------------------------------------------------
CREATE TABLE `tokens_revocados` (
  `id_token_revocado` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `jti` VARCHAR(64) NOT NULL COMMENT 'Identificador único del JWT',
  `id_usuario` INT UNSIGNED NULL DEFAULT NULL,
  `expira_en` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_token_revocado`),
  UNIQUE INDEX `uq_tokens_revocados_jti` (`jti` ASC),
  INDEX `idx_tokens_revocados_expira` (`expira_en` ASC),
  CONSTRAINT `fk_tokens_revocados_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE SET NULL
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 6 — PROVEEDORES (HU-36 a HU-40)
-- ============================================================

-- -----------------------------------------------------
-- Table `proveedores`
-- HU-36 a HU-39: NIT único, tipo, RNT opcional, contacto,
-- ciudad y estado.
-- -----------------------------------------------------
CREATE TABLE `proveedores` (
  `id_proveedor` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `nit` VARCHAR(15) NOT NULL,
  `tipo` ENUM('hotel', 'aerolinea', 'transporte', 'guia', 'operador', 'otro') NOT NULL,
  `rnt` VARCHAR(20) NULL DEFAULT NULL COMMENT 'Registro Nacional de Turismo (opcional)',
  `contacto_nombre` VARCHAR(100) NULL DEFAULT NULL,
  `telefono` VARCHAR(15) NOT NULL,
  `correo` VARCHAR(100) NOT NULL,
  `direccion` VARCHAR(150) NULL DEFAULT NULL,
  `ciudad` VARCHAR(60) NULL DEFAULT NULL,
  `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_proveedor`),
  UNIQUE INDEX `uq_proveedores_nit` (`nit` ASC),
  INDEX `idx_proveedores_tipo_estado` (`tipo` ASC, `estado` ASC)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `servicios_proveedor`
-- HU-40: servicios que ofrece cada proveedor, con tarifa y unidad.
-- Es el catálogo que se asocia a los paquetes (HU-27).
-- -----------------------------------------------------
CREATE TABLE `servicios_proveedor` (
  `id_servicio_proveedor` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_proveedor` INT UNSIGNED NOT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `tipo` ENUM('vuelo', 'hotel', 'actividad', 'traslado', 'seguro', 'alimentacion') NOT NULL,
  `tarifa` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `unidad` ENUM('persona', 'noche', 'trayecto', 'servicio') NOT NULL DEFAULT 'servicio',
  `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_servicio_proveedor`),
  INDEX `idx_servicios_proveedor_proveedor` (`id_proveedor` ASC),
  CONSTRAINT `fk_servicios_proveedor_proveedor`
    FOREIGN KEY (`id_proveedor`)
    REFERENCES `proveedores` (`id_proveedor`)
    ON DELETE CASCADE,
  CONSTRAINT `chk_servicios_proveedor_tarifa` CHECK (`tarifa` >= 0)
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 7 — CONTRATOS CON PROVEEDORES (HU-41 a HU-44)
-- ============================================================

-- -----------------------------------------------------
-- Table `contratos`
-- HU-41 y HU-42: código único, vigencia, condiciones,
-- valor pactado, documento y estado.
-- -----------------------------------------------------
CREATE TABLE `contratos` (
  `id_contrato` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(20) NOT NULL,
  `id_proveedor` INT UNSIGNED NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `condiciones` TEXT NOT NULL,
  `valor_pactado` DECIMAL(14,2) NULL DEFAULT NULL,
  `documento_url` VARCHAR(255) NULL DEFAULT NULL COMMENT 'PDF firmado de hasta 5 MB (HU-41)',
  `estado` ENUM('en_ejecucion', 'finalizado', 'terminado_anticipadamente') NOT NULL DEFAULT 'en_ejecucion',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_contrato`),
  UNIQUE INDEX `uq_contratos_codigo` (`codigo` ASC),
  INDEX `idx_contratos_proveedor_fechas` (`id_proveedor` ASC, `fecha_inicio` ASC, `fecha_fin` ASC),
  CONSTRAINT `fk_contratos_proveedor`
    FOREIGN KEY (`id_proveedor`)
    REFERENCES `proveedores` (`id_proveedor`)
    ON DELETE RESTRICT,
  CONSTRAINT `chk_contratos_fechas` CHECK (`fecha_fin` > `fecha_inicio`)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `otrosies`
-- HU-43: modificación numerada de un contrato.
-- -----------------------------------------------------
CREATE TABLE `otrosies` (
  `id_otrosi` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_contrato` INT UNSIGNED NOT NULL,
  `numero` TINYINT UNSIGNED NOT NULL,
  `fecha` DATE NOT NULL,
  `descripcion` TEXT NOT NULL,
  `nueva_fecha_fin` DATE NULL DEFAULT NULL,
  `documento_url` VARCHAR(255) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_otrosi`),
  UNIQUE INDEX `uq_otrosies_contrato_numero` (`id_contrato` ASC, `numero` ASC),
  CONSTRAINT `fk_otrosies_contrato`
    FOREIGN KEY (`id_contrato`)
    REFERENCES `contratos` (`id_contrato`)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `alertas_contrato`
-- HU-44: alerta diaria de contratos por vencer o vencidos.
-- -----------------------------------------------------
CREATE TABLE `alertas_contrato` (
  `id_alerta` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_contrato` INT UNSIGNED NOT NULL,
  `tipo` ENUM('por_vencer', 'vencido') NOT NULL,
  `mensaje` VARCHAR(300) NOT NULL,
  `fecha_alerta` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `enviada` TINYINT(1) NOT NULL DEFAULT 0,
  `leida` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_alerta`),
  INDEX `idx_alertas_contrato_contrato` (`id_contrato` ASC),
  INDEX `idx_alertas_contrato_estado` (`enviada` ASC, `leida` ASC),
  CONSTRAINT `fk_alertas_contrato_contrato`
    FOREIGN KEY (`id_contrato`)
    REFERENCES `contratos` (`id_contrato`)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 12 — RELACIÓN CON CLIENTES / CRM (HU-63 a HU-68)
-- ============================================================

-- -----------------------------------------------------
-- Table `clientes`
-- HU-66: ficha del cliente con o sin cuenta de usuario.
-- El documento y el correo identifican la ficha.
-- -----------------------------------------------------
CREATE TABLE `clientes` (
  `id_cliente` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` INT UNSIGNED NULL DEFAULT NULL COMMENT 'Cuenta de acceso; nulo si la ficha se creó en oficina (HU-66)',
  `tipo_documento` ENUM('CC', 'CE', 'PAS', 'TI') NOT NULL,
  `numero_documento` VARCHAR(20) NOT NULL,
  `nombre_completo` VARCHAR(100) NOT NULL,
  `correo` VARCHAR(100) NOT NULL,
  `celular` VARCHAR(10) NULL DEFAULT NULL,
  `fecha_nacimiento` DATE NULL DEFAULT NULL,
  `ciudad` VARCHAR(60) NULL DEFAULT NULL,
  `preferencias` VARCHAR(300) NULL DEFAULT NULL,
  `acepta_tratamiento_datos` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Ley 1581 de 2012',
  `fecha_aceptacion` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_cliente`),
  UNIQUE INDEX `uq_clientes_documento` (`tipo_documento` ASC, `numero_documento` ASC),
  UNIQUE INDEX `uq_clientes_correo` (`correo` ASC),
  UNIQUE INDEX `uq_clientes_usuario` (`id_usuario` ASC),
  INDEX `idx_clientes_nombre` (`nombre_completo` ASC),
  CONSTRAINT `fk_clientes_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE SET NULL
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `interacciones`
-- HU-63: llamada, correo, reunión, encuesta o WhatsApp.
-- Reemplaza a la tabla `crm` (el CRM es el módulo, no la entidad).
-- -----------------------------------------------------
CREATE TABLE `interacciones` (
  `id_interaccion` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_cliente` INT UNSIGNED NOT NULL,
  `id_usuario` INT UNSIGNED NULL DEFAULT NULL COMMENT 'Usuario que registró la interacción',
  `tipo` ENUM('llamada', 'correo', 'reunion', 'encuesta', 'whatsapp') NOT NULL,
  `descripcion` VARCHAR(500) NOT NULL,
  `resultado` VARCHAR(300) NULL DEFAULT NULL,
  `fecha_hora` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_interaccion`),
  INDEX `idx_interacciones_cliente` (`id_cliente` ASC, `fecha_hora` ASC),
  INDEX `idx_interacciones_usuario` (`id_usuario` ASC),
  CONSTRAINT `fk_interacciones_cliente`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE CASCADE,
  CONSTRAINT `fk_interacciones_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE SET NULL
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `categorias_interes`
-- HU-64: catálogo de categorías (Caribe, Aventura, Familiar...).
-- -----------------------------------------------------
CREATE TABLE `categorias_interes` (
  `id_categoria` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(60) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_categoria`),
  UNIQUE INDEX `uq_categorias_interes_nombre` (`nombre` ASC)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `cliente_categorias`
-- HU-64: relación N:M entre clientes y categorías.
-- -----------------------------------------------------
CREATE TABLE `cliente_categorias` (
  `id_cliente` INT UNSIGNED NOT NULL,
  `id_categoria` INT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_cliente`, `id_categoria`),
  INDEX `idx_cliente_categorias_categoria` (`id_categoria` ASC),
  CONSTRAINT `fk_cliente_categorias_cliente`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE CASCADE,
  CONSTRAINT `fk_cliente_categorias_categoria`
    FOREIGN KEY (`id_categoria`)
    REFERENCES `categorias_interes` (`id_categoria`)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 4 — PAQUETES TURÍSTICOS (HU-21 a HU-28)
-- ============================================================

-- -----------------------------------------------------
-- Table `destinos`
-- Fuente canonica de coordenadas y zona horaria para el clima.
-- Las columnas legacy de `paquetes_turisticos` se conservan por
-- compatibilidad, pero el destino referenciado tiene prioridad.
-- -----------------------------------------------------
CREATE TABLE `destinos` (
  `id_destino` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(120) NOT NULL,
  `pais` VARCHAR(80) NULL DEFAULT NULL,
  `latitud` DECIMAL(9,6) NULL DEFAULT NULL,
  `longitud` DECIMAL(9,6) NULL DEFAULT NULL,
  `zona_horaria` VARCHAR(64) NOT NULL DEFAULT 'auto',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_destino`),
  INDEX `idx_destinos_nombre` (`nombre` ASC),
  INDEX `idx_destinos_coordenadas` (`latitud` ASC, `longitud` ASC),
  CONSTRAINT `chk_destinos_latitud` CHECK (`latitud` IS NULL OR `latitud` BETWEEN -90 AND 90),
  CONSTRAINT `chk_destinos_longitud` CHECK (`longitud` IS NULL OR `longitud` BETWEEN -180 AND 180),
  CONSTRAINT `chk_destinos_zona_horaria` CHECK (
    `zona_horaria` = 'auto'
    OR `zona_horaria` IN ('UTC', 'GMT')
    OR `zona_horaria` REGEXP '^[A-Za-z]+(/[A-Za-z0-9_+-]+)+$'
  )
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `paquetes_turisticos`
-- HU-21 a HU-26 y HU-28: datos del producto, precio base
-- por persona, fechas, capacidad y estado del catálogo.
-- Los cupos disponibles se calculan con las reservas.
--
-- id_destino es la referencia canonica. latitud, longitud y
-- zona_horaria se conservan como columnas legacy/deprecadas para
-- no romper el CRUD original ni la migracion 001.
-- -----------------------------------------------------
CREATE TABLE `paquetes_turisticos` (
  `id_paquete` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_destino` INT UNSIGNED NULL DEFAULT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `descripcion` TEXT NOT NULL,
  `destino_principal` VARCHAR(80) NOT NULL,
  `tipo_destino` ENUM('nacional', 'internacional') NOT NULL,
  `precio_base` DECIMAL(12,2) NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `capacidad_maxima` SMALLINT UNSIGNED NOT NULL,
  `estado` ENUM('borrador', 'publicado', 'inactivo') NOT NULL DEFAULT 'borrador',
  `latitud` DECIMAL(9,6) NULL DEFAULT NULL COMMENT 'Legacy: usar destinos.latitud',
  `longitud` DECIMAL(9,6) NULL DEFAULT NULL COMMENT 'Legacy: usar destinos.longitud',
  `zona_horaria` VARCHAR(64) NOT NULL DEFAULT 'auto' COMMENT 'Legacy: usar destinos.zona_horaria',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_paquete`),
  UNIQUE INDEX `uq_paquetes_nombre` (`nombre` ASC),
  INDEX `idx_paquetes_catalogo` (`estado` ASC, `fecha_inicio` ASC, `fecha_fin` ASC),
  INDEX `idx_paquetes_destino` (`destino_principal` ASC),
  INDEX `idx_paquetes_id_destino` (`id_destino` ASC),
  CONSTRAINT `fk_paquetes_destino`
    FOREIGN KEY (`id_destino`)
    REFERENCES `destinos` (`id_destino`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `chk_paquetes_precio` CHECK (`precio_base` > 0),
  CONSTRAINT `chk_paquetes_fechas` CHECK (`fecha_fin` >= `fecha_inicio`),
  CONSTRAINT `chk_paquetes_capacidad` CHECK (`capacidad_maxima` BETWEEN 1 AND 9999),
  CONSTRAINT `chk_paquetes_latitud` CHECK (`latitud` IS NULL OR `latitud` BETWEEN -90 AND 90),
  CONSTRAINT `chk_paquetes_longitud` CHECK (`longitud` IS NULL OR `longitud` BETWEEN -180 AND 180)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `servicios_paquete`
-- HU-27: servicio concreto de un proveedor incluido en un
-- paquete, con su precio incluido. Reemplaza a la antigua
-- tabla catálogo + puente `PAQUETE_SERVICIO`.
-- -----------------------------------------------------
CREATE TABLE `servicios_paquete` (
  `id_servicio_paquete` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_paquete` INT UNSIGNED NOT NULL,
  `tipo` ENUM('vuelo', 'hotel', 'actividad', 'traslado', 'seguro', 'alimentacion') NOT NULL,
  `id_servicio_proveedor` INT UNSIGNED NULL DEFAULT NULL COMMENT 'Servicio del catálogo del proveedor (opcional)',
  `descripcion` VARCHAR(200) NULL DEFAULT NULL,
  `precio_incluido` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_servicio_paquete`),
  INDEX `idx_servicios_paquete_paquete` (`id_paquete` ASC),
  INDEX `idx_servicios_paquete_servicio_proveedor` (`id_servicio_proveedor` ASC),
  CONSTRAINT `fk_servicios_paquete_paquete`
    FOREIGN KEY (`id_paquete`)
    REFERENCES `paquetes_turisticos` (`id_paquete`)
    ON DELETE CASCADE,
  CONSTRAINT `fk_servicios_paquete_servicio_proveedor`
    FOREIGN KEY (`id_servicio_proveedor`)
    REFERENCES `servicios_proveedor` (`id_servicio_proveedor`)
    ON DELETE SET NULL,
  CONSTRAINT `chk_servicios_paquete_precio` CHECK (`precio_incluido` >= 0)
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 5 — ITINERARIOS (HU-29 a HU-35)
-- ============================================================

-- -----------------------------------------------------
-- Table `itinerarios`
-- HU-29 a HU-34: programa de viaje de un paquete.
-- La programación día a día vive en `actividades_itinerario`.
-- -----------------------------------------------------
CREATE TABLE `itinerarios` (
  `id_itinerario` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_paquete` INT UNSIGNED NOT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `descripcion` TEXT NULL DEFAULT NULL,
  `tipo` ENUM('familiar', 'aventura', 'romantico', 'cultural') NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `duracion_dias` TINYINT UNSIGNED GENERATED ALWAYS AS (DATEDIFF(`fecha_fin`, `fecha_inicio`) + 1) STORED COMMENT 'Calculada de las fechas (HU-29)',
  `precio_persona` DECIMAL(12,2) NOT NULL,
  `estado` ENUM('borrador', 'activo', 'inactivo') NOT NULL DEFAULT 'borrador',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_itinerario`),
  INDEX `idx_itinerarios_paquete` (`id_paquete` ASC, `estado` ASC),
  CONSTRAINT `fk_itinerarios_paquete`
    FOREIGN KEY (`id_paquete`)
    REFERENCES `paquetes_turisticos` (`id_paquete`)
    ON DELETE CASCADE,
  CONSTRAINT `chk_itinerarios_duracion` CHECK (`duracion_dias` BETWEEN 1 AND 30),
  CONSTRAINT `chk_itinerarios_fechas` CHECK (`fecha_fin` >= `fecha_inicio`),
  CONSTRAINT `chk_itinerarios_precio` CHECK (`precio_persona` > 0)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `actividades_itinerario`
-- HU-35: actividad programada por día, con horario, lugar y
-- servicio de proveedor opcional.
-- -----------------------------------------------------
CREATE TABLE `actividades_itinerario` (
  `id_actividad_itinerario` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_itinerario` INT UNSIGNED NOT NULL,
  `dia` TINYINT UNSIGNED NOT NULL,
  `hora_inicio` TIME NOT NULL,
  `hora_fin` TIME NOT NULL,
  `actividad` VARCHAR(100) NOT NULL,
  `lugar` VARCHAR(120) NULL DEFAULT NULL,
  `id_servicio_proveedor` INT UNSIGNED NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_actividad_itinerario`),
  INDEX `idx_actividades_itinerario_dia` (`id_itinerario` ASC, `dia` ASC, `hora_inicio` ASC),
  INDEX `idx_actividades_itinerario_servicio` (`id_servicio_proveedor` ASC),
  CONSTRAINT `fk_actividades_itinerario_itinerario`
    FOREIGN KEY (`id_itinerario`)
    REFERENCES `itinerarios` (`id_itinerario`)
    ON DELETE CASCADE,
  CONSTRAINT `fk_actividades_itinerario_servicio`
    FOREIGN KEY (`id_servicio_proveedor`)
    REFERENCES `servicios_proveedor` (`id_servicio_proveedor`)
    ON DELETE SET NULL,
  CONSTRAINT `chk_actividades_itinerario_dia` CHECK (`dia` >= 1),
  CONSTRAINT `chk_actividades_itinerario_horas` CHECK (`hora_fin` > `hora_inicio`)
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 8 — TRANSPORTE (HU-45 a HU-49)
-- ============================================================

-- -----------------------------------------------------
-- Table `transportes`
-- HU-45 a HU-48: vehículo o servicio del proveedor.
-- La asignación a paquetes vive en `programaciones_transporte`.
-- -----------------------------------------------------
CREATE TABLE `transportes` (
  `id_transporte` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_proveedor` INT UNSIGNED NOT NULL,
  `tipo_vehiculo` ENUM('bus', 'buseta', 'van', 'automovil', 'avion', 'lancha') NOT NULL,
  `placa_o_codigo` VARCHAR(15) NOT NULL,
  `capacidad` SMALLINT UNSIGNED NOT NULL,
  `disponibilidad` ENUM('disponible', 'en_servicio', 'mantenimiento') NOT NULL DEFAULT 'disponible',
  `estado` ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_transporte`),
  UNIQUE INDEX `uq_transportes_proveedor_placa` (`id_proveedor` ASC, `placa_o_codigo` ASC),
  INDEX `idx_transportes_disponibilidad` (`disponibilidad` ASC, `estado` ASC),
  CONSTRAINT `fk_transportes_proveedor`
    FOREIGN KEY (`id_proveedor`)
    REFERENCES `proveedores` (`id_proveedor`)
    ON DELETE RESTRICT,
  CONSTRAINT `chk_transportes_capacidad` CHECK (`capacidad` BETWEEN 1 AND 500)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `programaciones_transporte`
-- HU-49: asignación de un transporte a un paquete con
-- salida, regreso, punto de encuentro y cupos.
-- -----------------------------------------------------
CREATE TABLE `programaciones_transporte` (
  `id_programacion` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_transporte` INT UNSIGNED NOT NULL,
  `id_paquete` INT UNSIGNED NOT NULL,
  `fecha_hora_salida` DATETIME NOT NULL,
  `punto_encuentro` VARCHAR(150) NOT NULL,
  `fecha_hora_regreso` DATETIME NOT NULL,
  `cupos_asignados` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_programacion`),
  INDEX `idx_programaciones_transporte_fechas` (`id_transporte` ASC, `fecha_hora_salida` ASC),
  INDEX `idx_programaciones_paquete` (`id_paquete` ASC),
  CONSTRAINT `fk_programaciones_transporte`
    FOREIGN KEY (`id_transporte`)
    REFERENCES `transportes` (`id_transporte`)
    ON DELETE RESTRICT,
  CONSTRAINT `fk_programaciones_paquete`
    FOREIGN KEY (`id_paquete`)
    REFERENCES `paquetes_turisticos` (`id_paquete`)
    ON DELETE CASCADE,
  CONSTRAINT `chk_programaciones_fechas` CHECK (`fecha_hora_regreso` > `fecha_hora_salida`)
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 9 — RESERVAS (HU-50 a HU-54)
-- ============================================================

-- -----------------------------------------------------
-- Table `reservas`
-- HU-50 a HU-54: reserva de un paquete con su transporte,
-- pasajeros, valor total, estado y documentación.
-- -----------------------------------------------------
CREATE TABLE `reservas` (
  `id_reserva` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(12) NOT NULL COMMENT 'Formato RV-YYYY-NNNN',
  `id_cliente` INT UNSIGNED NOT NULL,
  `id_paquete` INT UNSIGNED NOT NULL,
  `id_programacion` INT UNSIGNED NULL DEFAULT NULL COMMENT 'Transporte elegido (opcional)',
  `id_usuario` INT UNSIGNED NULL DEFAULT NULL COMMENT 'Personal que gestiona la reserva (HU-51/HU-52)',
  `valor_total` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `estado` ENUM('pendiente', 'confirmada', 'cancelada', 'finalizada') NOT NULL DEFAULT 'pendiente',
  `documentacion_completa` TINYINT(1) NOT NULL DEFAULT 0,
  `motivo_cancelacion` VARCHAR(200) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_reserva`),
  UNIQUE INDEX `uq_reservas_codigo` (`codigo` ASC),
  INDEX `idx_reservas_cliente` (`id_cliente` ASC, `estado` ASC),
  INDEX `idx_reservas_paquete` (`id_paquete` ASC, `estado` ASC),
  INDEX `idx_reservas_programacion` (`id_programacion` ASC),
  INDEX `idx_reservas_usuario` (`id_usuario` ASC),
  CONSTRAINT `fk_reservas_cliente`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE RESTRICT,
  CONSTRAINT `fk_reservas_paquete`
    FOREIGN KEY (`id_paquete`)
    REFERENCES `paquetes_turisticos` (`id_paquete`)
    ON DELETE RESTRICT,
  CONSTRAINT `fk_reservas_programacion`
    FOREIGN KEY (`id_programacion`)
    REFERENCES `programaciones_transporte` (`id_programacion`)
    ON DELETE SET NULL,
  CONSTRAINT `fk_reservas_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE SET NULL,
  CONSTRAINT `chk_reservas_valor` CHECK (`valor_total` >= 0)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `pasajeros`
-- HU-50: viajeros de una reserva; el documento no se repite
-- dentro de la misma reserva.
-- -----------------------------------------------------
CREATE TABLE `pasajeros` (
  `id_pasajero` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_reserva` INT UNSIGNED NOT NULL,
  `nombre_completo` VARCHAR(100) NOT NULL,
  `tipo_documento` ENUM('CC', 'TI', 'RC', 'CE', 'PAS') NOT NULL,
  `numero_documento` VARCHAR(20) NOT NULL,
  `fecha_nacimiento` DATE NULL DEFAULT NULL,
  `telefono` VARCHAR(15) NULL DEFAULT NULL,
  `es_principal` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_pasajero`),
  UNIQUE INDEX `uq_pasajeros_reserva_documento` (`id_reserva` ASC, `numero_documento` ASC),
  CONSTRAINT `fk_pasajeros_reserva`
    FOREIGN KEY (`id_reserva`)
    REFERENCES `reservas` (`id_reserva`)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 11 — VENTAS Y PAGOS (HU-59 a HU-62)
-- ============================================================

-- -----------------------------------------------------
-- Table `ventas`
-- HU-59 y HU-62: cobro de una reserva confirmada. Solo puede
-- existir una venta no anulada por reserva (columna generada).
-- -----------------------------------------------------
CREATE TABLE `ventas` (
  `id_venta` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_reserva` INT UNSIGNED NOT NULL,
  `id_usuario` INT UNSIGNED NULL DEFAULT NULL COMMENT 'Usuario que registró o anuló la venta (RF-VEN-09)',
  `monto` DECIMAL(12,2) NOT NULL,
  `saldo` DECIMAL(12,2) NOT NULL,
  `fecha_venta` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `estado` ENUM('pendiente', 'pagada', 'anulada') NOT NULL DEFAULT 'pendiente',
  `motivo_anulacion` VARCHAR(200) NULL DEFAULT NULL,
  `reembolso_pendiente` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'RF-VEN-10',
  `reserva_activa` INT UNSIGNED GENERATED ALWAYS AS (
    CASE WHEN `estado` = 'anulada' THEN NULL ELSE `id_reserva` END
  ) STORED,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_venta`),
  UNIQUE INDEX `uq_ventas_reserva_activa` (`reserva_activa` ASC),
  INDEX `idx_ventas_reserva` (`id_reserva` ASC),
  INDEX `idx_ventas_fecha_estado` (`fecha_venta` ASC, `estado` ASC),
  INDEX `idx_ventas_usuario` (`id_usuario` ASC),
  CONSTRAINT `fk_ventas_reserva`
    FOREIGN KEY (`id_reserva`)
    REFERENCES `reservas` (`id_reserva`)
    ON DELETE RESTRICT,
  CONSTRAINT `fk_ventas_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE SET NULL,
  CONSTRAINT `chk_ventas_monto` CHECK (`monto` >= 0),
  CONSTRAINT `chk_ventas_saldo` CHECK (`saldo` >= 0),
  CONSTRAINT `chk_ventas_reembolso` CHECK (`reembolso_pendiente` >= 0)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `pagos`
-- HU-60: pagos y abonos con método, referencia, resultado y
-- comprobante. Reemplaza el método de pago embebido en ventas.
-- -----------------------------------------------------
CREATE TABLE `pagos` (
  `id_pago` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_venta` INT UNSIGNED NOT NULL,
  `metodo` ENUM('tarjeta', 'transferencia', 'efectivo') NOT NULL,
  `valor` DECIMAL(12,2) NOT NULL,
  `referencia` VARCHAR(40) NULL DEFAULT NULL COMMENT 'Obligatoria salvo efectivo',
  `resultado` ENUM('aprobado', 'rechazado') NOT NULL,
  `motivo_rechazo` VARCHAR(150) NULL DEFAULT NULL,
  `comprobante_numero` VARCHAR(20) NULL DEFAULT NULL,
  `fecha` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_pago`),
  UNIQUE INDEX `uq_pagos_comprobante` (`comprobante_numero` ASC),
  INDEX `idx_pagos_venta` (`id_venta` ASC, `fecha` ASC),
  CONSTRAINT `fk_pagos_venta`
    FOREIGN KEY (`id_venta`)
    REFERENCES `ventas` (`id_venta`)
    ON DELETE CASCADE,
  CONSTRAINT `chk_pagos_valor` CHECK (`valor` > 0),
  CONSTRAINT `chk_pagos_referencia` CHECK (`metodo` = 'efectivo' OR `referencia` IS NOT NULL)
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 12 — CRM: PQR (HU-67 y HU-68)
-- ============================================================

-- -----------------------------------------------------
-- Table `pqr`
-- HU-67 y HU-68: petición, queja, reclamo o sugerencia.
-- -----------------------------------------------------
CREATE TABLE `pqr` (
  `id_pqr` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `radicado` VARCHAR(15) NOT NULL,
  `id_cliente` INT UNSIGNED NOT NULL,
  `tipo` ENUM('peticion', 'queja', 'reclamo', 'sugerencia') NOT NULL,
  `id_reserva` INT UNSIGNED NULL DEFAULT NULL,
  `descripcion` VARCHAR(1000) NOT NULL,
  `estado` ENUM('radicada', 'en_tramite', 'respondida', 'cerrada') NOT NULL DEFAULT 'radicada',
  `respuesta` TEXT NULL DEFAULT NULL,
  `fecha_radicacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_respuesta` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_pqr`),
  UNIQUE INDEX `uq_pqr_radicado` (`radicado` ASC),
  INDEX `idx_pqr_cliente` (`id_cliente` ASC, `estado` ASC),
  INDEX `idx_pqr_reserva` (`id_reserva` ASC),
  CONSTRAINT `fk_pqr_cliente`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE CASCADE,
  CONSTRAINT `fk_pqr_reserva`
    FOREIGN KEY (`id_reserva`)
    REFERENCES `reservas` (`id_reserva`)
    ON DELETE SET NULL
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 10 — CONFIRMACIONES Y NOTIFICACIONES (HU-55 a HU-58)
-- ============================================================

-- -----------------------------------------------------
-- Table `configuracion_notificaciones`
-- HU-55: interruptor global. Una sola fila (id = 1).
-- -----------------------------------------------------
CREATE TABLE `configuracion_notificaciones` (
  `id_configuracion` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `notificaciones_globales` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_configuracion`),
  CONSTRAINT `chk_configuracion_notificaciones_unica` CHECK (`id_configuracion` = 1)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `plantillas_notificacion`
-- HU-55: asunto, cuerpo y activación por tipo.
-- -----------------------------------------------------
CREATE TABLE `plantillas_notificacion` (
  `id_plantilla` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tipo` ENUM('confirmacion', 'recordatorio', 'cambio', 'cancelacion') NOT NULL,
  `asunto` VARCHAR(150) NOT NULL,
  `cuerpo_html` TEXT NOT NULL,
  `activa` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_plantilla`),
  UNIQUE INDEX `uq_plantillas_notificacion_tipo` (`tipo` ASC)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `envios_notificacion`
-- HU-56 a HU-58: registro de cada envío, reintentos y error.
-- -----------------------------------------------------
CREATE TABLE `envios_notificacion` (
  `id_envio` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_plantilla` INT UNSIGNED NOT NULL,
  `id_reserva` INT UNSIGNED NOT NULL,
  `destinatario` VARCHAR(100) NOT NULL,
  `fecha` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `estado` ENUM('exito', 'fallo') NOT NULL,
  `error` VARCHAR(200) NULL DEFAULT NULL,
  `intentos` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_envio`),
  INDEX `idx_envios_notificacion_reserva` (`id_reserva` ASC, `fecha` ASC),
  INDEX `idx_envios_notificacion_estado` (`estado` ASC),
  CONSTRAINT `fk_envios_notificacion_plantilla`
    FOREIGN KEY (`id_plantilla`)
    REFERENCES `plantillas_notificacion` (`id_plantilla`)
    ON DELETE RESTRICT,
  CONSTRAINT `fk_envios_notificacion_reserva`
    FOREIGN KEY (`id_reserva`)
    REFERENCES `reservas` (`id_reserva`)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- ÉPICA 13 — MEDICIÓN DEL DESEMPEÑO (HU-69 a HU-73)
-- ============================================================

-- -----------------------------------------------------
-- Table `encuestas`
-- HU-69 y HU-70: una encuesta por reserva finalizada, con
-- calificación por aspecto, comentario y categoría de análisis.
-- Reemplaza a `retroalimentacion`.
-- -----------------------------------------------------
CREATE TABLE `encuestas` (
  `id_encuesta` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_reserva` INT UNSIGNED NOT NULL,
  `id_cliente` INT UNSIGNED NULL DEFAULT NULL COMMENT 'Nulo si la encuesta es anónima',
  `anonima` TINYINT(1) NOT NULL DEFAULT 0,
  `calificacion_general` TINYINT UNSIGNED NOT NULL,
  `calificacion_transporte` TINYINT UNSIGNED NULL DEFAULT NULL,
  `calificacion_alojamiento` TINYINT UNSIGNED NULL DEFAULT NULL,
  `calificacion_itinerario` TINYINT UNSIGNED NULL DEFAULT NULL,
  `comentario` VARCHAR(1000) NULL DEFAULT NULL,
  `categoria` VARCHAR(40) NULL DEFAULT NULL COMMENT 'Categoría asignada al analizar (HU-70)',
  `fecha` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_encuesta`),
  UNIQUE INDEX `uq_encuestas_reserva` (`id_reserva` ASC),
  INDEX `idx_encuestas_cliente` (`id_cliente` ASC),
  INDEX `idx_encuestas_fecha` (`fecha` ASC),
  CONSTRAINT `fk_encuestas_reserva`
    FOREIGN KEY (`id_reserva`)
    REFERENCES `reservas` (`id_reserva`)
    ON DELETE CASCADE,
  CONSTRAINT `fk_encuestas_cliente`
    FOREIGN KEY (`id_cliente`)
    REFERENCES `clientes` (`id_cliente`)
    ON DELETE SET NULL,
  CONSTRAINT `chk_encuestas_general` CHECK (`calificacion_general` BETWEEN 1 AND 5),
  CONSTRAINT `chk_encuestas_transporte` CHECK (`calificacion_transporte` IS NULL OR `calificacion_transporte` BETWEEN 1 AND 5),
  CONSTRAINT `chk_encuestas_alojamiento` CHECK (`calificacion_alojamiento` IS NULL OR `calificacion_alojamiento` BETWEEN 1 AND 5),
  CONSTRAINT `chk_encuestas_itinerario` CHECK (`calificacion_itinerario` IS NULL OR `calificacion_itinerario` BETWEEN 1 AND 5)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `informes_desempeno`
-- HU-71: informe personalizado con periodo, métricas y
-- recomendaciones.
-- -----------------------------------------------------
CREATE TABLE `informes_desempeno` (
  `id_informe` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `titulo` VARCHAR(150) NOT NULL,
  `periodo_inicio` DATE NOT NULL,
  `periodo_fin` DATE NOT NULL,
  `metricas` JSON NOT NULL COMMENT 'Reservas, ocupación, ingresos, calificación, uso de transporte',
  `recomendaciones` TEXT NULL DEFAULT NULL,
  `id_usuario` INT UNSIGNED NULL DEFAULT NULL,
  `fecha_generacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_informe`),
  INDEX `idx_informes_desempeno_periodo` (`periodo_inicio` ASC, `periodo_fin` ASC),
  INDEX `idx_informes_desempeno_usuario` (`id_usuario` ASC),
  CONSTRAINT `fk_informes_desempeno_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE SET NULL,
  CONSTRAINT `chk_informes_desempeno_fechas` CHECK (`periodo_fin` >= `periodo_inicio`)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `informes_envio`
-- HU-71: envío del informe a una lista de correos.
-- -----------------------------------------------------
CREATE TABLE `informes_envio` (
  `id_envio_informe` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_informe` INT UNSIGNED NOT NULL,
  `correo` VARCHAR(100) NOT NULL,
  `fecha_envio` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `estado` ENUM('exito', 'fallo') NOT NULL,
  `error` VARCHAR(200) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_envio_informe`),
  INDEX `idx_informes_envio_informe` (`id_informe` ASC),
  CONSTRAINT `fk_informes_envio_informe`
    FOREIGN KEY (`id_informe`)
    REFERENCES `informes_desempeno` (`id_informe`)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- AUDITORÍA (transversal; HU-43 exige registrar cambios)
-- ============================================================

-- -----------------------------------------------------
-- Table `bitacora`
-- Registro de acciones para auditoría y trazabilidad.
-- -----------------------------------------------------
CREATE TABLE `bitacora` (
  `id_bitacora` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` INT UNSIGNED NULL DEFAULT NULL,
  `tabla_afectada` VARCHAR(60) NOT NULL,
  `id_registro` BIGINT UNSIGNED NULL DEFAULT NULL,
  `accion` ENUM('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'LOGIN_FALLIDO') NOT NULL,
  `descripcion` VARCHAR(500) NULL DEFAULT NULL,
  `fecha_hora` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_bitacora`),
  INDEX `idx_bitacora_usuario` (`id_usuario` ASC),
  INDEX `idx_bitacora_tabla` (`tabla_afectada` ASC, `id_registro` ASC),
  INDEX `idx_bitacora_fecha` (`fecha_hora` ASC),
  CONSTRAINT `fk_bitacora_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `usuarios` (`id_usuario`)
    ON DELETE SET NULL
) ENGINE = InnoDB;

-- ============================================================
-- DATOS DE EJEMPLO
-- Se conserva un conjunto pequeño y coherente con las HU.
-- El hash bcrypt corresponde a una clave demo; cámbielo en producción.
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

-- ============================================================
-- Restauración de la configuración de sesión
-- ============================================================
SET SQL_MODE = @OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS = @OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS = @OLD_UNIQUE_CHECKS;

-- ============================================================
-- FIN DEL SCRIPT
-- ============================================================
