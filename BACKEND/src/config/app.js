// ==========================================================
// config/app.js
// Configuracion de la aplicacion Express: aqui se registran los
// middlewares globales y se montan las rutas. Se separa de
// index.js para mantener la configuracion de la app aislada del
// arranque del servidor (buena practica muy comun en Express).
// ==========================================================

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();

// ----------------------------------------------------------
// Middlewares globales
// ----------------------------------------------------------
app.use(cors());

// En pruebas no se registra cada peticion: mantiene la salida de
// `npm test` limpia y evita ruido en la CI.
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ----------------------------------------------------------
// Rutas de la API
// Cada router define sus endpoints relativos y aqui se monta
// bajo el prefijo "/api/<recurso>".
// ----------------------------------------------------------
app.use('/api/actividades-itinerario', require('../routes/ActividadesItinerarioRoutes'));
app.use('/api/alertas-contrato', require('../routes/AlertasContratoRoutes'));
app.use('/api/bitacora', require('../routes/BitacoraRoutes'));
app.use('/api/categorias-interes', require('../routes/CategoriasInteresRoutes'));
app.use('/api/cliente-categorias', require('../routes/ClienteCategoriasRoutes'));
app.use('/api/clientes', require('../routes/ClientesRoutes'));
app.use('/api/configuracion-notificaciones', require('../routes/ConfiguracionNotificacionesRoutes'));
app.use('/api/contratos', require('../routes/ContratosRoutes'));
app.use('/api/encuestas', require('../routes/EncuestasRoutes'));
app.use('/api/envios-notificacion', require('../routes/EnviosNotificacionRoutes'));
app.use('/api/informes-desempeno', require('../routes/InformesDesempenoRoutes'));
app.use('/api/informes-envio', require('../routes/InformesEnvioRoutes'));
app.use('/api/interacciones', require('../routes/InteraccionesRoutes'));
app.use('/api/itinerarios', require('../routes/ItinerariosRoutes'));
app.use('/api/modulos', require('../routes/ModulosRoutes'));
app.use('/api/otrosies', require('../routes/OtrosiesRoutes'));
app.use('/api/pagos', require('../routes/PagosRoutes'));
app.use('/api/paquetes-turisticos', require('../routes/PaquetesTuristicosRoutes'));
app.use('/api/pasajeros', require('../routes/PasajerosRoutes'));
app.use('/api/permisos', require('../routes/PermisosRoutes'));
app.use('/api/plantillas-notificacion', require('../routes/PlantillasNotificacionRoutes'));
app.use('/api/pqr', require('../routes/PQRRoutes'));
app.use('/api/programaciones-transporte', require('../routes/ProgramacionesTransporteRoutes'));
app.use('/api/proveedores', require('../routes/ProveedoresRoutes'));
app.use('/api/reservas', require('../routes/ReservasRoutes'));
app.use('/api/roles', require('../routes/RolesRoutes'));
app.use('/api/servicios-paquete', require('../routes/ServiciosPaqueteRoutes'));
app.use('/api/servicios-proveedor', require('../routes/ServiciosProveedorRoutes'));
app.use('/api/tokens-recuperacion', require('../routes/TokensRecuperacionRoutes'));
app.use('/api/tokens-revocados', require('../routes/TokensRevocadosRoutes'));
app.use('/api/transportes', require('../routes/TransportesRoutes'));
app.use('/api/usuarios', require('../routes/UsuariosRoutes'));
app.use('/api/ventas', require('../routes/VentasRoutes'));

// Modulo de clima (Open-Meteo). Toda su implementacion vive en
// BACKEND/open_meteo/; aqui solo se monta el router.
app.use('/api/weather', require('../../open_meteo/routes/WeatherRoutes'));

// ----------------------------------------------------------
// Ruta no encontrada
// ----------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada.',
    data: null,
  });
});

// ----------------------------------------------------------
// Manejo global de errores
// ----------------------------------------------------------
app.use((error, req, res, next) => {
  console.error('Error no controlado:', error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Error interno del servidor.',
    data: null,
  });
});

module.exports = app;
