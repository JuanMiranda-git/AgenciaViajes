-- ============================================================
-- Base de datos: tourmanager
-- Sistema de Gestión de Operaciones Turísticas
-- Script reestructurado a partir de:
--   SRS/historias-usuario-Agencia_Viajes.md (73 HU, 13 épicas)
--   SRS/SRS-Agencia_Viajes-v2.0.md §6.1 (modelo lógico de datos)
-- ============================================================

-- ============================================================
-- Recordatorio importante:
-- agencia_viajes es el nombre del esquema de base de datos que contiene todas las tablas y relaciones, por lo que este script debe ejecutarse dentro de ese esquema.
-- seed: insert de datos de ejemplo para poblar la base de datos.
-- admin: creación de usuario y asignación de permisos para la administración de datos.
-- El mejor orden para ejectuar los scripts es: primero agencia_viajes.sql, segundo admin.sql y luego seed.sql para rellenar la base de datos.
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
-- Restauración de la configuración de sesión
-- ============================================================
SET SQL_MODE = @OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS = @OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS = @OLD_UNIQUE_CHECKS;

-- ============================================================
-- FIN DEL SCRIPT
-- ============================================================
