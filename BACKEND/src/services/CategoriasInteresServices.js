// ==========================================================
// services/CategoriasInteresServices.js
// HU-64: Categorias de interes para clientes
// ==========================================================

const Database = require('../config/database');
const AppError = require('../utils/AppError');

class CategoriasInteresServices {
  constructor() {
    this.database = new Database();
  }

  // La tabla categorias_interes solo tiene id_categoria y nombre (unico).
  async listar() {
    return this.database.ejecutarConsulta(
      `SELECT id_categoria, nombre, created_at, updated_at
       FROM categorias_interes
       ORDER BY nombre ASC`
    );
  }

  async crear(data) {
    const nombre = typeof data.nombre === 'string' ? data.nombre.trim() : '';
    if (!nombre) {
      throw AppError.validacion('El nombre de la categoria es obligatorio.');
    }
    if (nombre.length > 60) {
      throw AppError.validacion('El nombre de la categoria no puede superar 60 caracteres.');
    }

    let result;
    try {
      result = await this.database.ejecutarConsulta(
        'INSERT INTO categorias_interes (nombre) VALUES (?)',
        [nombre]
      );
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw AppError.conflicto(`Ya existe una categoria llamada "${nombre}".`);
      }
      throw error;
    }

    const rows = await this.database.ejecutarConsulta(
      'SELECT * FROM categorias_interes WHERE id_categoria = ?',
      [result.insertId]
    );
    return rows[0];
  }
}

module.exports = CategoriasInteresServices;
