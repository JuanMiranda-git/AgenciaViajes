class InformesEnvio {

    #id;
    #idInforme;
    #correo;
    #fechaEnvio;
    #estado;
    #error;
    #createdAt;
    #updatedAt;

    constructor(id, idInforme, correo, fechaEnvio, estado, error, createdAt, updatedAt) {
        this.#id = id;
        this.#idInforme = idInforme;
        this.#correo = correo;
        this.#fechaEnvio = fechaEnvio;
        this.#estado = estado;
        this.#error = error;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdInforme(idInforme) {
        this.#idInforme = idInforme;
    }

    getIdInforme() {
        return this.#idInforme;
    }

    setCorreo(correo) {
        this.#correo = correo;
    }

    getCorreo() {
        return this.#correo;
    }

    setFechaEnvio(fechaEnvio) {
        this.#fechaEnvio = fechaEnvio;
    }

    getFechaEnvio() {
        return this.#fechaEnvio;
    }

    setEstado(estado) {
        this.#estado = estado;
    }

    getEstado() {
        return this.#estado;
    }

    setError(error) {
        this.#error = error;
    }

    getError() {
        return this.#error;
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
            idInforme: this.#idInforme,
            correo: this.#correo,
            fechaEnvio: this.#fechaEnvio,
            estado: this.#estado,
            error: this.#error,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = InformesEnvio;
