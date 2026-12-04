class EnviosNotificacion {

    #id;
    #idPlantilla;
    #idReserva;
    #destinatario;
    #fecha;
    #estado;
    #error;
    #intentos;
    #createdAt;
    #updatedAt;

    constructor(id, idPlantilla, idReserva, destinatario, fecha, estado, error, intentos, createdAt, updatedAt) {
        this.#id = id;
        this.#idPlantilla = idPlantilla;
        this.#idReserva = idReserva;
        this.#destinatario = destinatario;
        this.#fecha = fecha;
        this.#estado = estado;
        this.#error = error;
        this.#intentos = intentos;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdPlantilla(idPlantilla) {
        this.#idPlantilla = idPlantilla;
    }

    getIdPlantilla() {
        return this.#idPlantilla;
    }

    setIdReserva(idReserva) {
        this.#idReserva = idReserva;
    }

    getIdReserva() {
        return this.#idReserva;
    }

    setDestinatario(destinatario) {
        this.#destinatario = destinatario;
    }

    getDestinatario() {
        return this.#destinatario;
    }

    setFecha(fecha) {
        this.#fecha = fecha;
    }

    getFecha() {
        return this.#fecha;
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

    setIntentos(intentos) {
        this.#intentos = intentos;
    }

    getIntentos() {
        return this.#intentos;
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
            idPlantilla: this.#idPlantilla,
            idReserva: this.#idReserva,
            destinatario: this.#destinatario,
            fecha: this.#fecha,
            estado: this.#estado,
            error: this.#error,
            intentos: this.#intentos,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = EnviosNotificacion;
