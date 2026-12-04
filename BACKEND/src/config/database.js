/** Esta clase gestionara la conexión a la base de datos por medio de un pool de conexiones, se abrira la conexcion a base de datos por cada transaccion que se realice.
 * Tendra un atributo que guarda poll de conexciones
 * y tres metodos y un cuarto opcional:
 * 1. El metodo de abrir la conexcion a la base de datos
 * 2. El metodo de cerrar la conexcion a la base de datos
 * 3. el metodo de ejecutar la consulta SQL que pide por paramatros la sql (consulta) y los parametros de la consulta
 * 4. El metodo de probar conexcion que es opcional**/

require('dotenv').config();

const mysql = require('mysql2/promise');

class Database {

    #pool = null;
    #connection = null;
    #isConnected = false;

    constructor() {
        this.#pool = mysql.createPool({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            dateStrings: true,
        });
    }

    async abrirConexion() {
        if (this.#isConnected) {
            return this.#connection;
        }

        try {
            this.#connection = await this.#pool.getConnection();
            this.#isConnected = true;
            return this.#connection;
        } catch (error) {
            console.error('Error al conectar a la base de datos:', error);
            throw error;
        }
    }

    async cerrarConexion() {
        if (!this.#connection) {
            this.#isConnected = false;
            return; 
        }

        try {
            await this.#connection.release();
        } catch (error) {
            console.error('Error al desconectar de la base de datos:', error);
            throw error;
        } finally {
            this.#connection = null;
            this.#isConnected = false;
        }
    }

    async ejecutarConsulta(sql, parametros = []) {
        try {
            // Si hay una conexión abierta explícitamente se reutiliza; de lo
            // contrario el pool toma una conexión y la libera al terminar.
            const ejecutor = this.#connection ?? this.#pool;
            const [rows] = await ejecutor.execute(sql, parametros);
            return rows;
        } catch (error) {
            console.error('Error al ejecutar la consulta', error);
            throw error;
        }
    }

    async probarConexion() {
        try {
            await this.#pool.execute('SELECT 1');
            return true;
        } catch (error) {
            console.error('Error al probar conexión', error);
            return false;
        }
    }
}

module.exports = Database;
