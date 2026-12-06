const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const { rutaNoEncontrada, manejadorErrores } = require('../middlewares/errorHandler');

const app = express();

// ----------------------------------------------------------
// Middlewares globales
// ----------------------------------------------------------
app.use(cors());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ----------------------------------------------------------
// Rutas de la API v1
// ----------------------------------------------------------
const v1 = express.Router();

// Autenticacion (publica — sin verificarToken)
v1.use('/auth', require('../routes/AuthRoutes'));

// Reportes transversales
v1.use('/reportes', require('../routes/ReportesRoutes'));

// Catalogo publico (sin autenticacion)
v1.use('/catalogo', require('../routes/CatalogoRoutes'));

// Recursos de negocio
v1.use('/paquetes', require('../routes/PaquetesTuristicosRoutes'));
v1.use('/servicios-paquete', require('../routes/ServiciosPaqueteRoutes'));
v1.use('/itinerarios', require('../routes/ItinerariosRoutes'));
v1.use('/actividades-itinerario', require('../routes/ActividadesItinerarioRoutes'));
v1.use('/proveedores', require('../routes/ProveedoresRoutes'));
v1.use('/servicios-proveedor', require('../routes/ServiciosProveedorRoutes'));
v1.use('/contratos', require('../routes/ContratosRoutes'));
v1.use('/otrosies', require('../routes/OtrosiesRoutes'));
v1.use('/alertas-contrato', require('../routes/AlertasContratoRoutes'));
v1.use('/transportes', require('../routes/TransportesRoutes'));
v1.use('/programaciones-transporte', require('../routes/ProgramacionesTransporteRoutes'));
v1.use('/reservas', require('../routes/ReservasRoutes'));
v1.use('/pasajeros', require('../routes/PasajerosRoutes'));
v1.use('/pagos', require('../routes/PagosRoutes'));
v1.use('/ventas', require('../routes/VentasRoutes'));
v1.use('/clientes', require('../routes/ClientesRoutes'));
v1.use('/cliente-categorias', require('../routes/ClienteCategoriasRoutes'));
v1.use('/interacciones', require('../routes/InteraccionesRoutes'));
v1.use('/pqr', require('../routes/PQRRoutes'));
v1.use('/categorias-interes', require('../routes/CategoriasInteresRoutes'));
v1.use('/notificaciones', require('../routes/NotificacionesRoutes'));
v1.use('/plantillas-notificacion', require('../routes/PlantillasNotificacionRoutes'));
v1.use('/configuracion-notificaciones', require('../routes/ConfiguracionNotificacionesRoutes'));
v1.use('/envios-notificacion', require('../routes/EnviosNotificacionRoutes'));
v1.use('/informes-envio', require('../routes/InformesEnvioRoutes'));
v1.use('/desempeno', require('../routes/DesempenoRoutes'));
v1.use('/informes-desempeno', require('../routes/InformesDesempenoRoutes'));
v1.use('/encuestas', require('../routes/EncuestasRoutes'));
v1.use('/indicadores', require('../routes/IndicadoresRoutes'));
v1.use('/modulos', require('../routes/ModulosRoutes'));
v1.use('/permisos', require('../routes/PermisosRoutes'));
v1.use('/bitacora', require('../routes/BitacoraRoutes'));
v1.use('/roles', require('../routes/RolesRoutes'));
v1.use('/usuarios', require('../routes/UsuariosRoutes'));
v1.use('/tokens-recuperacion', require('../routes/TokensRecuperacionRoutes'));
v1.use('/tokens-revocados', require('../routes/TokensRevocadosRoutes'));

app.use('/api/v1', v1);

// Open-Meteo (clima) — mantiene su prefijo propio
app.use('/api/weather', require('../../open_meteo/routes/WeatherRoutes'));

// ----------------------------------------------------------
// Frontend estatico (FRONTEND/). Las paginas usan rutas absolutas
// desde la raiz (/CSS/..., /HTML/...), por eso se sirven desde "/".
// Va despues de la API para que /api/* nunca caiga aqui.
// ----------------------------------------------------------
const FRONTEND_DIR = path.resolve(__dirname, '../../../FRONTEND');
app.use(express.static(FRONTEND_DIR, { index: 'index.html', extensions: ['html'] }));

// ----------------------------------------------------------
// Ruta no encontrada y manejador global de errores
// DEBEN ser los ultimos app.use() registrados.
// ----------------------------------------------------------
app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
