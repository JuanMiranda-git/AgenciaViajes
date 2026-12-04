class PQR {

    #id;
    #radicado;
    #idCliente;
    #tipo;
    #idReserva;
    #descripcion;
    #estado;
    #respuesta;
    #fechaRadicacion;
    #fechaRespuesta;
    #createdAt;
    #updatedAt;

    constructor(id, radicado, idCliente, tipo, idReserva, descripcion, estado, respuesta, fechaRadicacion, fechaRespuesta, createdAt, updatedAt) {
        this.#id = id;
        this.#radicado = radicado;
        this.#idCliente = idCliente;
        this.#tipo = tipo;
        this.#idReserva = idReserva;
        this.#descripcion = descripcion;
        this.#estado = estado;
        this.#respuesta = respuesta;
        this.#fechaRadicacion = fechaRadicacion;
        this.#fechaRespuesta = fechaRespuesta;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setRadicado(radicado) {
        this.#radicado = radicado;
    }

    getRadicado() {
        return this.#radicado;
    }

    setIdCliente(idCliente) {
        this.#idCliente = idCliente;
    }

    getIdCliente() {
        return this.#idCliente;
    }

    setTipo(tipo) {
        this.#tipo = tipo;
    }

    getTipo() {
        return this.#tipo;
    }

    setIdReserva(idReserva) {
        this.#idReserva = idReserva;
    }

    getIdReserva() {
        return this.#idReserva;
    }

    setDescripcion(descripcion) {
        this.#descripcion = descripcion;
    }

    getDescripcion() {
        return this.#descripcion;
    }

    setEstado(estado) {
        this.#estado = estado;
    }

    getEstado() {
        return this.#estado;
    }

    setRespuesta(respuesta) {
        this.#respuesta = respuesta;
    }

    getRespuesta() {
        return this.#respuesta;
    }

    setFechaRadicacion(fechaRadicacion) {
        this.#fechaRadicacion = fechaRadicacion;
    }

    getFechaRadicacion() {
        return this.#fechaRadicacion;
    }

    setFechaRespuesta(fechaRespuesta) {
        this.#fechaRespuesta = fechaRespuesta;
    }

    getFechaRespuesta() {
        return this.#fechaRespuesta;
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
            radicado: this.#radicado,
            idCliente: this.#idCliente,
            tipo: this.#tipo,
            idReserva: this.#idReserva,
            descripcion: this.#descripcion,
            estado: this.#estado,
            respuesta: this.#respuesta,
            fechaRadicacion: this.#fechaRadicacion,
            fechaRespuesta: this.#fechaRespuesta,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = PQR;
