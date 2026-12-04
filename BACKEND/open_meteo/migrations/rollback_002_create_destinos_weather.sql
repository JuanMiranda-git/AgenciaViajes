-- ============================================================
-- open_meteo/migrations/rollback_002_create_destinos_weather.sql
-- Rollback de la migracion 002.
--
-- Elimina id_destino (FK, indice y columna) y la tabla destinos.
-- CONSERVA las columnas legacy latitud, longitud y zona_horaria de
-- paquetes_turisticos, tal como exige la decision v3.
--
-- NO ejecutar automaticamente. Requiere backup y prueba previa.
-- ============================================================

SET NAMES utf8mb4;

DROP PROCEDURE IF EXISTS `open_meteo_drop_fk`;

DELIMITER //
CREATE PROCEDURE `open_meteo_drop_fk`()
BEGIN
  IF (
    SELECT COUNT(*)
    FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'paquetes_turisticos'
      AND CONSTRAINT_NAME = 'fk_paquetes_destino'
      AND CONSTRAINT_TYPE = 'FOREIGN KEY'
  ) > 0 THEN
    ALTER TABLE `paquetes_turisticos` DROP FOREIGN KEY `fk_paquetes_destino`;
  END IF;
END//
DELIMITER ;

DROP PROCEDURE IF EXISTS `open_meteo_drop_index`;

DELIMITER //
CREATE PROCEDURE `open_meteo_drop_index`()
BEGIN
  IF (
    SELECT COUNT(*)
    FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'paquetes_turisticos'
      AND INDEX_NAME = 'idx_paquetes_id_destino'
  ) > 0 THEN
    ALTER TABLE `paquetes_turisticos` DROP INDEX `idx_paquetes_id_destino`;
  END IF;
END//
DELIMITER ;

DROP PROCEDURE IF EXISTS `open_meteo_drop_column`;

DELIMITER //
CREATE PROCEDURE `open_meteo_drop_column`()
BEGIN
  IF (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'paquetes_turisticos'
      AND COLUMN_NAME = 'id_destino'
  ) > 0 THEN
    ALTER TABLE `paquetes_turisticos` DROP COLUMN `id_destino`;
  END IF;
END//
DELIMITER ;

CALL `open_meteo_drop_fk`();
CALL `open_meteo_drop_index`();
CALL `open_meteo_drop_column`();

DROP TABLE IF EXISTS `destinos`;

DROP PROCEDURE IF EXISTS `open_meteo_drop_column`;
DROP PROCEDURE IF EXISTS `open_meteo_drop_index`;
DROP PROCEDURE IF EXISTS `open_meteo_drop_fk`;
