// ==========================================================
// utils/codigosHttp.js
// Codigos de estado HTTP utilizados por los controladores.
// Centralizarlos evita numeros magicos y mantiene consistencia
// en las respuestas de la API.
// ==========================================================

const CODIGOS_HTTP = {
    OBTENIDO: 200,
    CREADO: 201,
    SOLICITUD_INCORRECTA: 400,
    NO_ENCONTRADO: 404,
    CONFLICTO: 409,
    ERROR_INTERNO: 500,
};

module.exports = CODIGOS_HTTP;
