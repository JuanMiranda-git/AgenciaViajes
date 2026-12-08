const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { capturarAsync } = require('./errorHandler');
const config = require('../config/env');
const Database = require('../config/database');

const db = new Database();

/**
 * Verifica el token JWT del header Authorization.
 * Si es valido, adjunta los datos del usuario a req.usuario.
 */
const verificarToken = capturarAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw AppError.noAutorizado('Se requiere autenticacion. Incluye el token en el header Authorization: Bearer <token>.');
  }

  const token = authHeader.slice(7);
  let payload;

  try {
    payload = jwt.verify(token, config.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw AppError.noAutorizado('El token ha expirado. Inicia sesion nuevamente.');
    }
    throw AppError.noAutorizado('Token invalido.');
  }

  // Verificar que el token no haya sido revocado (logout).
  const revocados = await db.ejecutarConsulta(
    'SELECT id_token_revocado FROM tokens_revocados WHERE jti = ? LIMIT 1',
    [payload.jti]
  );

  if (revocados.length > 0) {
    throw AppError.noAutorizado('El token ha sido revocado. Inicia sesion nuevamente.');
  }

  req.usuario = payload;
  next();
});

/**
 * Fabrica de middlewares de autorizacion por permiso.
 *
 * @param {string} modulo  Nombre del modulo (p. ej. "reservas").
 * @param {string} accion  'ver' | 'crear' | 'editar' | 'cambiar_estado'
 */
function autorizarPermiso(modulo, accion) {
  const campoPermiso = `puede_${accion}`;

  return capturarAsync(async (req, res, next) => {
    if (!req.usuario) {
      throw AppError.noAutorizado('Se requiere autenticacion.');
    }

    // El rol Administrador tiene acceso total (consistente con el frontend).
    if (req.usuario.rol === 'Administrador') {
      return next();
    }

    const moduloNormalizado = String(modulo).replace(/^\//, '');
    const permisos = req.usuario.permisos ?? [];
    const tiene = permisos.some((p) => {
      const nombreModulo = String(p.modulo ?? '').replace(/^\//, '');
      return nombreModulo === moduloNormalizado && Number(p[campoPermiso]) === 1;
    });

    if (!tiene) {
      throw AppError.prohibido(`No tienes permiso para ${accion} en el modulo "${modulo}".`);
    }

    next();
  });
}

module.exports = { verificarToken, autorizarPermiso };
