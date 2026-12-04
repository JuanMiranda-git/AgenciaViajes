class AlertasContrato {

    #id;
    #idContrato;
    #tipo;
    #mensaje;
    #fechaAlerta;
    #enviada;
    #leida;
    #createdAt;
    #updatedAt;

    constructor(id, idContrato, tipo, mensaje, fechaAlerta, enviada, leida, createdAt, updatedAt) {
        this.#id = id;
        this.#idContrato = idContrato;
        this.#tipo = tipo;
        this.#mensaje = mensaje;
        this.#fechaAlerta = fechaAlerta;
        this.#enviada = enviada;
        this.#leida = leida;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdContrato(idContrato) {
        this.#idContrato = idContrato;
    }

    getIdContrato() {
        return this.#idContrato;
    }

    setTipo(tipo) {
        this.#tipo = tipo;
    }

    getTipo() {
        return this.#tipo;
    }

    setMensaje(mensaje) {
        this.#mensaje = mensaje;
    }

    getMensaje() {
        return this.#mensaje;
    }

    setFechaAlerta(fechaAlerta) {
        this.#fechaAlerta = fechaAlerta;
    }

    getFechaAlerta() {
        return this.#fechaAlerta;
    }

    setEnviada(enviada) {
        this.#enviada = enviada;
    }

    getEnviada() {
        return this.#enviada;
    }

    setLeida(leida) {
        this.#leida = leida;
    }

    getLeida() {
        return this.#leida;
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
            idContrato: this.#idContrato,
            tipo: this.#tipo,
            mensaje: this.#mensaje,
            fechaAlerta: this.#fechaAlerta,
            enviada: this.#enviada,
            leida: this.#leida,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = AlertasContrato;
