class PlantillasNotificacion {

    #id;
    #tipo;
    #asunto;
    #cuerpoHtml;
    #activa;
    #createdAt;
    #updatedAt;

    constructor(id, tipo, asunto, cuerpoHtml, activa, createdAt, updatedAt) {
        this.#id = id;
        this.#tipo = tipo;
        this.#asunto = asunto;
        this.#cuerpoHtml = cuerpoHtml;
        this.#activa = activa;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setTipo(tipo) {
        this.#tipo = tipo;
    }

    getTipo() {
        return this.#tipo;
    }

    setAsunto(asunto) {
        this.#asunto = asunto;
    }

    getAsunto() {
        return this.#asunto;
    }

    setCuerpoHtml(cuerpoHtml) {
        this.#cuerpoHtml = cuerpoHtml;
    }

    getCuerpoHtml() {
        return this.#cuerpoHtml;
    }

    setActiva(activa) {
        this.#activa = activa;
    }

    getActiva() {
        return this.#activa;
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
            tipo: this.#tipo,
            asunto: this.#asunto,
            cuerpoHtml: this.#cuerpoHtml,
            activa: this.#activa,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = PlantillasNotificacion;
