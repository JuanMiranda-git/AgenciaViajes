-- ============================================================
-- Recordatorio importante:
-- agencia_viajes es el nombre del esquema de base de datos que contiene todas las tablas y relaciones, por lo que este script debe ejecutarse dentro de ese esquema.
-- seed: insert de datos de ejemplo para poblar la base de datos.
-- admin: creación de usuario y asignación de permisos para la administración de datos.
-- El mejor orden para ejectuar los scripts es: primero agencia_viajes.sql, segundo admin.sql y luego seed.sql para rellenar la base de datos.
-- ============================================================

-- desde la misma maquina donde corre MySQL.
CREATE USER IF NOT EXISTS 'AV_manager'@'localhost' IDENTIFIED BY 'AV_pass_2027_9265';

-- Le damos los permisos de datos (CRUD) sobre TODAS las tablas del esquema.
-- SELECT -> leer | INSERT -> crear | UPDATE -> actualizar | DELETE -> borrar
GRANT SELECT, INSERT, UPDATE, DELETE ON `agencia_viajes`.* TO 'AV_manager'@'localhost';

-- Recargamos la tabla de privilegios para que los cambios apliquen ya.
FLUSH PRIVILEGES;

-- Verificacion: debe listar los GRANT otorgados arriba.
SHOW GRANTS FOR 'AV_manager'@'localhost';