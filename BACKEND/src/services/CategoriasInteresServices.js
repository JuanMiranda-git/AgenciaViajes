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

  async listar() {
    const rows = await this.database.ejecutarConsulta(
      `SELECT id_categoria, nombre, descripcion, estado, created_at, updated_at
       FROM categorias_interes
       ORDER BY nombre ASC`
    );
    return rows;
  }

  async crear(data) {
    const { nombre, descripcion, estado } = data;

    if (!nombre || typeof nombre !== 'string' || nombre.trim().length === 0) {
      throw AppError.validacion('El nombre de la categoria es obligatorio.');
    }

    const estadosValidos = ['activo', 'inactivo'];
    const estadoFinal = estado && estadosValidos.includes(estado) ? estado : 'activo';

    const result = await this.database.ejecutarConsulta(
      `INSERT INTO categorias_interes (nombre, descripcion, estado) VALUES (?, ?, ?)`,
      [nombre.trim(), descripcion ?? null, estadoFinal]
    );

    const rows = await this.database.ejecutarConsulta(
      'SELECT * FROM categorias_interes WHERE id_categoria = ?',
      [result.insertId]
    );
    return rows[0];
  }
}

module.exports = CategoriasInteresServices;
