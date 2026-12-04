const { capturarAsync } = require('../middlewares/errorHandler');
const AuthService = require('../services/AuthService');
const AppError = require('../utils/AppError');
const respuesta = require('../utils/respuesta');

const authService = new AuthService();

/**
 * POST /api/v1/auth/login
 * HU-16: Iniciar sesion con correo y contrasena.
 */
const login = capturarAsync(async (req, res) => {
  const { correo, contrasena } = req.body ?? {};

  if (!correo || !contrasena) {
    throw AppError.validacion('Los campos "correo" y "contrasena" son obligatorios.');
  }

  const { token, usuario } = await authService.login(correo, contrasena);

  return respuesta.exito(res, {
    mensaje: 'Sesion iniciada correctamente.',
    data: { token, usuario }
  });
});

/**
 * POST /api/v1/auth/logout
 * HU-17: Cerrar sesion e invalidar el token.
 */
const logout = capturarAsync(async (req, res) => {
  await authService.logout(req.usuario);

  return respuesta.exito(res, { mensaje: 'Sesion cerrada correctamente.', data: null });
});

/**
 * POST /api/v1/auth/recuperar
 * HU-18: Solicitar enlace de recuperacion de contrasena.
 */
const recuperar = capturarAsync(async (req, res) => {
  const { correo } = req.body ?? {};

  if (!correo) {
    throw AppError.validacion('El campo "correo" es obligatorio.');
  }

  await authService.recuperar(correo);

  // Siempre responde igual exista o no el correo (FR-007).
  return respuesta.exito(res, {
    mensaje: 'Si el correo esta registrado, recibiras un enlace para restablecer tu contrasena.',
    data: null
  });
});

/**
 * POST /api/v1/auth/restablecer
 * HU-19: Restablecer contrasena con el token recibido por correo.
 */
const restablecer = capturarAsync(async (req, res) => {
  const { token, contrasena, confirmacion } = req.body ?? {};

  if (!token) {
    throw AppError.validacion('El campo "token" es obligatorio.');
  }
  if (!contrasena || !confirmacion) {
    throw AppError.validacion('Los campos "contrasena" y "confirmacion" son obligatorios.');
  }
  if (contrasena !== confirmacion) {
    throw AppError.validacion('La confirmacion no coincide con la contrasena.');
  }

  await authService.restablecer(token, contrasena);

  return respuesta.exito(res, { mensaje: 'Contrasena cambiada correctamente.', data: null });
});

/**
 * POST /api/v1/auth/registro
 * HU-20: Registro de nuevo cliente.
 */
const registro = capturarAsync(async (req, res) => {
  const {
    nombre_completo,
    tipo_documento,
    numero_documento,
    correo,
    celular,
    contrasena,
    confirmacion,
    acepta_tratamiento_datos
  } = req.body ?? {};

  // Validacion de presencia de campos obligatorios.
  const faltantes = [];
  if (!nombre_completo) faltantes.push('nombre_completo');
  if (!tipo_documento) faltantes.push('tipo_documento');
  if (!numero_documento) faltantes.push('numero_documento');
  if (!correo) faltantes.push('correo');
  if (!celular) faltantes.push('celular');
  if (!contrasena) faltantes.push('contrasena');
  if (!confirmacion) faltantes.push('confirmacion');

  if (faltantes.length > 0) {
    throw AppError.validacion(
      `Los siguientes campos son obligatorios: ${faltantes.join(', ')}.`
    );
  }

  if (contrasena !== confirmacion) {
    throw AppError.validacion('La confirmacion no coincide con la contrasena.');
  }

  if (!acepta_tratamiento_datos) {
    throw AppError.validacion('Debes aceptar la autorizacion de tratamiento de datos para crear la cuenta.');
  }

  const { token, usuario } = await authService.registro({
    nombre_completo,
    tipo_documento,
    numero_documento,
    correo,
    celular,
    contrasena,
    acepta_tratamiento_datos
  });

  return respuesta.creado(res, {
    mensaje: 'Cuenta creada correctamente.',
    data: { token, usuario }
  });
});

module.exports = { login, logout, recuperar, restablecer, registro };
