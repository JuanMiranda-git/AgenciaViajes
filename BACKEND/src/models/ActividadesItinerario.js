class ActividadesItinerario {

    #id;
    #idItinerario;
    #dia;
    #horaInicio;
    #horaFin;
    #actividad;
    #lugar;
    #idServicioProveedor;
    #createdAt;
    #updatedAt;

    constructor(id, idItinerario, dia, horaInicio, horaFin, actividad, lugar, idServicioProveedor, createdAt, updatedAt) {
        this.#id = id;
        this.#idItinerario = idItinerario;
        this.#dia = dia;
        this.#horaInicio = horaInicio;
        this.#horaFin = horaFin;
        this.#actividad = actividad;
        this.#lugar = lugar;
        this.#idServicioProveedor = idServicioProveedor;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdItinerario(idItinerario) {
        this.#idItinerario = idItinerario;
    }

    getIdItinerario() {
        return this.#idItinerario;
    }

    setDia(dia) {
        this.#dia = dia;
    }

    getDia() {
        return this.#dia;
    }

    setHoraInicio(horaInicio) {
        this.#horaInicio = horaInicio;
    }

    getHoraInicio() {
        return this.#horaInicio;
    }

    setHoraFin(horaFin) {
        this.#horaFin = horaFin;
    }

    getHoraFin() {
        return this.#horaFin;
    }

    setActividad(actividad) {
        this.#actividad = actividad;
    }

    getActividad() {
        return this.#actividad;
    }

    setLugar(lugar) {
        this.#lugar = lugar;
    }

    getLugar() {
        return this.#lugar;
    }

    setIdServicioProveedor(idServicioProveedor) {
        this.#idServicioProveedor = idServicioProveedor;
    }

    getIdServicioProveedor() {
        return this.#idServicioProveedor;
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
            idItinerario: this.#idItinerario,
            dia: this.#dia,
            horaInicio: this.#horaInicio,
            horaFin: this.#horaFin,
            actividad: this.#actividad,
            lugar: this.#lugar,
            idServicioProveedor: this.#idServicioProveedor,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = ActividadesItinerario;
