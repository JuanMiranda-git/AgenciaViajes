// ==========================================================
// index.js
// Punto de entrada del backend. Verifica la conexion con la
// base de datos, arranca el servidor Express y lo deja
// escuchando en el puerto definido por APP_PORT.
// ==========================================================

const app = require('./config/app');
const { PORT } = require('./config/env');
const Database = require('./config/database');

const database = new Database();

async function iniciarServidor() {
  const conectado = await database.probarConexion();

  if (!conectado) {
    console.error('No se pudo conectar a la base de datos. El servidor no se iniciara.');
    process.exit(1);
  }

  console.log('Conexion a la base de datos establecida.');

  const servidor = app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });

  // Cierre ordenado: deja de aceptar peticiones y libera la conexion.
  const cerrarServidor = (senal) => {
    console.log(`\n${senal} recibido. Cerrando servidor...`);
    servidor.close(async () => {
      try {
        await database.cerrarConexion();
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', () => cerrarServidor('SIGINT'));
  process.on('SIGTERM', () => cerrarServidor('SIGTERM'));
}

iniciarServidor().catch((error) => {
  console.error('Error al iniciar el servidor:', error);
  process.exit(1);
});
