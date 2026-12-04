class ConfiguracionNotificaciones {

    #id;
    #notificacionesGlobales;
    #createdAt;
    #updatedAt;

    constructor(id, notificacionesGlobales, createdAt, updatedAt) {
        this.#id = id;
        this.#notificacionesGlobales = notificacionesGlobales;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setNotificacionesGlobales(notificacionesGlobales) {
        this.#notificacionesGlobales = notificacionesGlobales;
    }

    getNotificacionesGlobales() {
        return this.#notificacionesGlobales;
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
            notificacionesGlobales: this.#notificacionesGlobales,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = ConfiguracionNotificaciones;
