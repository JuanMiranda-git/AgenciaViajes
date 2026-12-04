class Bitacora {

    #id;
    #idUsuario;
    #tablaAfectada;
    #idRegistro;
    #accion;
    #descripcion;
    #fechaHora;

    constructor(id, idUsuario, tablaAfectada, idRegistro, accion, descripcion, fechaHora) {
        this.#id = id;
        this.#idUsuario = idUsuario;
        this.#tablaAfectada = tablaAfectada;
        this.#idRegistro = idRegistro;
        this.#accion = accion;
        this.#descripcion = descripcion;
        this.#fechaHora = fechaHora;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdUsuario(idUsuario) {
        this.#idUsuario = idUsuario;
    }

    getIdUsuario() {
        return this.#idUsuario;
    }

    setTablaAfectada(tablaAfectada) {
        this.#tablaAfectada = tablaAfectada;
    }

    getTablaAfectada() {
        return this.#tablaAfectada;
    }

    setIdRegistro(idRegistro) {
        this.#idRegistro = idRegistro;
    }

    getIdRegistro() {
        return this.#idRegistro;
    }

    setAccion(accion) {
        this.#accion = accion;
    }

    getAccion() {
        return this.#accion;
    }

    setDescripcion(descripcion) {
        this.#descripcion = descripcion;
    }

    getDescripcion() {
        return this.#descripcion;
    }

    setFechaHora(fechaHora) {
        this.#fechaHora = fechaHora;
    }

    getFechaHora() {
        return this.#fechaHora;
    }

    toJSON() {
        return {
            id: this.#id,
            idUsuario: this.#idUsuario,
            tablaAfectada: this.#tablaAfectada,
            idRegistro: this.#idRegistro,
            accion: this.#accion,
            descripcion: this.#descripcion,
            fechaHora: this.#fechaHora
        };
    }
}

module.exports = Bitacora;
