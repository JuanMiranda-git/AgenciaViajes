-- ============================================================
-- open_meteo/migrations/002_create_destinos_weather.sql
-- Migracion ADITIVA e IDEMPOTENTE para el modulo de clima.
--
-- NO la ejecutes automaticamente desde la aplicacion. El operador
-- debe hacer backup, verificar la version de MySQL/MariaDB y probarla
-- primero en un entorno de prueba.
--
-- Requisitos:
--   - MySQL 8.0.16+ o MariaDB 10.2+ (CHECK, FK e information_schema).
--   - Ejecutar con un cliente que soporte DELIMITER (mysql CLI).
--
-- Que hace:
--   1. crea destinos;
--   2. agrega id_destino + FK en paquetes_turisticos si faltan;
--   3. agrega latitud/longitud/zona_horaria legacy si faltan;
--   4. rellena destinos desde las columnas legacy existentes;
--   5. asigna id_destino a esos paquetes.
-- ============================================================

SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- 1. Tabla destinos
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `destinos` (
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

-- ------------------------------------------------------------
-- Procedimientos auxiliares para hacer la migracion idempotente
-- en MySQL 8 y MariaDB (que no comparten ADD COLUMN IF NOT EXISTS).
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS `open_meteo_add_column`;

DELIMITER //
CREATE PROCEDURE `open_meteo_add_column`(
  IN p_tabla VARCHAR(64),
  IN p_columna VARCHAR(64),
  IN p_definicion TEXT
)
BEGIN
  IF (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_tabla
      AND COLUMN_NAME = p_columna
  ) = 0 THEN
    SET @open_meteo_sql = CONCAT(
      'ALTER TABLE `', p_tabla, '` ADD COLUMN `', p_columna, '` ', p_definicion
    );
    PREPARE open_meteo_stmt FROM @open_meteo_sql;
    EXECUTE open_meteo_stmt;
    DEALLOCATE PREPARE open_meteo_stmt;
  END IF;
END//
DELIMITER ;

DROP PROCEDURE IF EXISTS `open_meteo_add_index`;

DELIMITER //
CREATE PROCEDURE `open_meteo_add_index`(
  IN p_tabla VARCHAR(64),
  IN p_indice VARCHAR(64),
  IN p_columnas TEXT
)
BEGIN
  IF (
    SELECT COUNT(*)
    FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_tabla
      AND INDEX_NAME = p_indice
  ) = 0 THEN
    SET @open_meteo_sql = CONCAT(
      'ALTER TABLE `', p_tabla, '` ADD INDEX `', p_indice, '` (', p_columnas, ')'
    );
    PREPARE open_meteo_stmt FROM @open_meteo_sql;
    EXECUTE open_meteo_stmt;
    DEALLOCATE PREPARE open_meteo_stmt;
  END IF;
END//
DELIMITER ;

DROP PROCEDURE IF EXISTS `open_meteo_add_fk`;

DELIMITER //
CREATE PROCEDURE `open_meteo_add_fk`()
BEGIN
  IF (
    SELECT COUNT(*)
    FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'paquetes_turisticos'
      AND CONSTRAINT_NAME = 'fk_paquetes_destino'
      AND CONSTRAINT_TYPE = 'FOREIGN KEY'
  ) = 0 THEN
    ALTER TABLE `paquetes_turisticos`
      ADD CONSTRAINT `fk_paquetes_destino`
      FOREIGN KEY (`id_destino`)
      REFERENCES `destinos` (`id_destino`)
      ON DELETE SET NULL
      ON UPDATE CASCADE;
  END IF;
END//
DELIMITER ;

DROP PROCEDURE IF EXISTS `open_meteo_add_check`;

DELIMITER //
CREATE PROCEDURE `open_meteo_add_check`(
  IN p_tabla VARCHAR(64),
  IN p_nombre VARCHAR(64),
  IN p_expresion TEXT
)
BEGIN
  IF (
    SELECT COUNT(*)
    FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = p_tabla
      AND CONSTRAINT_NAME = p_nombre
      AND CONSTRAINT_TYPE = 'CHECK'
  ) = 0 THEN
    SET @open_meteo_sql = CONCAT(
      'ALTER TABLE `', p_tabla, '` ADD CONSTRAINT `', p_nombre, '` CHECK (', p_expresion, ')'
    );
    PREPARE open_meteo_stmt FROM @open_meteo_sql;
    EXECUTE open_meteo_stmt;
    DEALLOCATE PREPARE open_meteo_stmt;
  END IF;
END//
DELIMITER ;

-- ------------------------------------------------------------
-- 2. Columnas nuevas en paquetes_turisticos (solo si faltan)
-- ------------------------------------------------------------
CALL `open_meteo_add_column`(
  'paquetes_turisticos',
  'id_destino',
  'INT UNSIGNED NULL DEFAULT NULL AFTER `id_paquete`'
);

CALL `open_meteo_add_column`(
  'paquetes_turisticos',
  'latitud',
  'DECIMAL(9,6) NULL DEFAULT NULL COMMENT ''Legacy: usar destinos.latitud'''
);

CALL `open_meteo_add_column`(
  'paquetes_turisticos',
  'longitud',
  'DECIMAL(9,6) NULL DEFAULT NULL COMMENT ''Legacy: usar destinos.longitud'''
);

CALL `open_meteo_add_column`(
  'paquetes_turisticos',
  'zona_horaria',
  'VARCHAR(64) NOT NULL DEFAULT ''auto'' COMMENT ''Legacy: usar destinos.zona_horaria'''
);

CALL `open_meteo_add_index`(
  'paquetes_turisticos',
  'idx_paquetes_id_destino',
  '`id_destino` ASC'
);

CALL `open_meteo_add_fk`();

CALL `open_meteo_add_check`(
  'paquetes_turisticos',
  'chk_paquetes_latitud',
  '`latitud` IS NULL OR `latitud` BETWEEN -90 AND 90'
);

CALL `open_meteo_add_check`(
  'paquetes_turisticos',
  'chk_paquetes_longitud',
  '`longitud` IS NULL OR `longitud` BETWEEN -180 AND 180'
);

-- ------------------------------------------------------------
-- 3. Rellenar destinos desde las columnas legacy
-- ------------------------------------------------------------
INSERT INTO `destinos` (`nombre`, `pais`, `latitud`, `longitud`, `zona_horaria`)
SELECT
  p.`destino_principal`,
  NULL,
  p.`latitud`,
  p.`longitud`,
  CASE
    WHEN p.`zona_horaria` IS NULL OR TRIM(p.`zona_horaria`) = '' THEN 'auto'
    WHEN p.`zona_horaria` = 'auto'
      OR p.`zona_horaria` IN ('UTC', 'GMT')
      OR p.`zona_horaria` REGEXP '^[A-Za-z]+(/[A-Za-z0-9_+-]+)+$'
      THEN p.`zona_horaria`
    ELSE 'auto'
  END
FROM `paquetes_turisticos` p
WHERE p.`id_destino` IS NULL
  AND p.`latitud` IS NOT NULL
  AND p.`longitud` IS NOT NULL
  AND p.`latitud` BETWEEN -90 AND 90
  AND p.`longitud` BETWEEN -180 AND 180
  AND NOT EXISTS (
    SELECT 1
    FROM `destinos` d
    WHERE d.`nombre` = p.`destino_principal`
      AND d.`latitud` = p.`latitud`
      AND d.`longitud` = p.`longitud`
  );

-- ------------------------------------------------------------
-- 4. Asignar id_destino a los paquetes que ya tienen coordenadas
-- ------------------------------------------------------------
UPDATE `paquetes_turisticos` p
INNER JOIN `destinos` d
  ON d.`nombre` = p.`destino_principal`
 AND d.`latitud` = p.`latitud`
 AND d.`longitud` = p.`longitud`
SET p.`id_destino` = d.`id_destino`
WHERE p.`id_destino` IS NULL;

-- Sincronizar las columnas legacy cuando el destino es la fuente.
UPDATE `paquetes_turisticos` p
INNER JOIN `destinos` d ON d.`id_destino` = p.`id_destino`
SET
  p.`latitud` = d.`latitud`,
  p.`longitud` = d.`longitud`,
  p.`zona_horaria` = d.`zona_horaria`
WHERE d.`latitud` IS NOT NULL
  AND d.`longitud` IS NOT NULL;

-- ------------------------------------------------------------
-- Limpieza de procedimientos auxiliares
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS `open_meteo_add_check`;
DROP PROCEDURE IF EXISTS `open_meteo_add_fk`;
DROP PROCEDURE IF EXISTS `open_meteo_add_index`;
DROP PROCEDURE IF EXISTS `open_meteo_add_column`;
