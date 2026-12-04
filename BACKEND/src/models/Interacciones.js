class Interacciones {

    #id;
    #idCliente;
    #idUsuario;
    #tipo;
    #descripcion;
    #resultado;
    #fechaHora;
    #createdAt;
    #updatedAt;

    constructor(id, idCliente, idUsuario, tipo, descripcion, resultado, fechaHora, createdAt, updatedAt) {
        this.#id = id;
        this.#idCliente = idCliente;
        this.#idUsuario = idUsuario;
        this.#tipo = tipo;
        this.#descripcion = descripcion;
        this.#resultado = resultado;
        this.#fechaHora = fechaHora;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdCliente(idCliente) {
        this.#idCliente = idCliente;
    }

    getIdCliente() {
        return this.#idCliente;
    }

    setIdUsuario(idUsuario) {
        this.#idUsuario = idUsuario;
    }

    getIdUsuario() {
        return this.#idUsuario;
    }

    setTipo(tipo) {
        this.#tipo = tipo;
    }

    getTipo() {
        return this.#tipo;
    }

    setDescripcion(descripcion) {
        this.#descripcion = descripcion;
    }

    getDescripcion() {
        return this.#descripcion;
    }

    setResultado(resultado) {
        this.#resultado = resultado;
    }

    getResultado() {
        return this.#resultado;
    }

    setFechaHora(fechaHora) {
        this.#fechaHora = fechaHora;
    }

    getFechaHora() {
        return this.#fechaHora;
    }

    setCreatedAt(createdAt) {
        this.#createdAt = createdAt;
    }

    getCreatedAt() {
        return this.#createdAt;
    }

    setUpdatedAt(updatedAt) {
        this.#updatedAt = updatedAt;
    }

    getUpdatedAt() {
        return this.#updatedAt;
    }

    toJSON() {
        return {
            id: this.#id,
            idCliente: this.#idCliente,
            idUsuario: this.#idUsuario,
            tipo: this.#tipo,
            descripcion: this.#descripcion,
            resultado: this.#resultado,
            fechaHora: this.#fechaHora,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Interacciones;
