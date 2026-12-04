/**
 * open_meteo/services/WeatherCache.js
 * ---------------------------------------------------------------------
 * Cache en memoria con TTL y ventana de "stale" para tolerar caidas
 * temporales del proveedor.
 *
 * Decision v3: la cache es en memoria y NO se comparte entre procesos.
 * Antes de escalar a varias instancias debe implementarse la MISMA
 * interfaz (obtener, obtenerEntrada, obtenerExpirado, guardar, eliminar,
 * limpiar) sobre Redis. WeatherService no necesita cambiar.
 *
 * Una entrada se considera:
 *   - fresca:  ahora <= expiraEn.
 *   - vencida: expiraEn < ahora <= expiraEn + staleMaxMs (se puede usar
 *              como fallback).
 *   - muerta:  ahora > expiraEn + staleMaxMs (no se sirve).
 */

class WeatherCache {
  #entradas;
  #ttlMs;
  #staleMaxMs;
  #maxEntradas;
  #ahora;

  constructor(opciones = {}) {
    const {
      ttlMs = 7200000,
      staleMaxMs = 21600000,
      maxEntries = 500,
      ahora = () => Date.now(),
    } = opciones;

    this.#entradas = new Map();
    this.#ttlMs = ttlMs;
    this.#staleMaxMs = staleMaxMs;
    this.#maxEntradas = maxEntries;
    this.#ahora = ahora;
  }

  get ttlMs() {
    return this.#ttlMs;
  }

  get staleMaxMs() {
    return this.#staleMaxMs;
  }

  get tamano() {
    return this.#entradas.size;
  }

  /** Devuelve el valor solo si la entrada sigue fresca. */
  obtener(clave) {
    const entrada = this.#entradas.get(clave);

    if (!entrada) {
      return null;
    }

    if (this.#ahora() > entrada.expiraEn) {
      return null;
    }

    return entrada.valor;
  }

  /**
   * Devuelve una copia de la entrada con metadatos, sin importar si
   * esta vencida. Util para diagnostico y pruebas.
   */
  obtenerEntrada(clave) {
    const entrada = this.#entradas.get(clave);

    if (!entrada) {
      return null;
    }

    const ahora = this.#ahora();
    return {
      valor: entrada.valor,
      creadoEn: entrada.creadoEn,
      expiraEn: entrada.expiraEn,
      vencida: ahora > entrada.expiraEn,
      edadMs: ahora - entrada.creadoEn,
    };
  }

  /**
   * Devuelve el valor de una entrada vencida siempre que no haya
   * superado la ventana maxima de stale.
   */
  obtenerExpirado(clave, staleMaxMs = this.#staleMaxMs) {
    const entrada = this.#entradas.get(clave);

    if (!entrada) {
      return null;
    }

    const ahora = this.#ahora();

    if (ahora <= entrada.expiraEn) {
      return null;
    }

    if (ahora > entrada.expiraEn + staleMaxMs) {
      return null;
    }

    return entrada.valor;
  }

  /** Guarda un valor y devuelve la entrada creada. */
  guardar(clave, valor, ttlMs = this.#ttlMs) {
    const ahora = this.#ahora();

    if (this.#entradas.has(clave)) {
      // Al actualizar, movemos la clave al final para que el orden de
      // insercion refleje el uso reciente.
      this.#entradas.delete(clave);
    } else if (this.#entradas.size >= this.#maxEntradas) {
      this.#podar();
    }

    const entrada = {
      valor,
      creadoEn: ahora,
      expiraEn: ahora + ttlMs,
    };

    this.#entradas.set(clave, entrada);
    return { ...entrada };
  }

  /** Elimina una entrada. Devuelve true si existia. */
  eliminar(clave) {
    return this.#entradas.delete(clave);
  }

  /** Vacía toda la cache. */
  limpiar() {
    this.#entradas.clear();
  }

  // ------------------------------------------------------------------
  // Eviccion interna
  // ------------------------------------------------------------------

  #podar() {
    const ahora = this.#ahora();

    // Primero eliminamos las entradas muertas.
    for (const [clave, entrada] of this.#entradas.entries()) {
      if (ahora > entrada.expiraEn + this.#staleMaxMs) {
        this.#entradas.delete(clave);
      }
    }

    // Si aun no hay espacio, eliminamos la mas antigua.
    while (this.#entradas.size >= this.#maxEntradas) {
      const claveMasAntigua = this.#entradas.keys().next().value;
      if (claveMasAntigua === undefined) {
        break;
      }
      this.#entradas.delete(claveMasAntigua);
    }
  }
}

module.exports = WeatherCache;
