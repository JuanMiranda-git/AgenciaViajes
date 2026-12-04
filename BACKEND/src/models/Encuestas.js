class Encuestas {

    #id;
    #idReserva;
    #idCliente;
    #anonima;
    #calificacionGeneral;
    #calificacionTransporte;
    #calificacionAlojamiento;
    #calificacionItinerario;
    #comentario;
    #categoria;
    #fecha;
    #createdAt;
    #updatedAt;

    constructor(id, idReserva, idCliente, anonima, calificacionGeneral, calificacionTransporte, calificacionAlojamiento, calificacionItinerario, comentario, categoria, fecha, createdAt, updatedAt) {
        this.#id = id;
        this.#idReserva = idReserva;
        this.#idCliente = idCliente;
        this.#anonima = anonima;
        this.#calificacionGeneral = calificacionGeneral;
        this.#calificacionTransporte = calificacionTransporte;
        this.#calificacionAlojamiento = calificacionAlojamiento;
        this.#calificacionItinerario = calificacionItinerario;
        this.#comentario = comentario;
        this.#categoria = categoria;
        this.#fecha = fecha;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdReserva(idReserva) {
        this.#idReserva = idReserva;
    }

    getIdReserva() {
        return this.#idReserva;
    }

    setIdCliente(idCliente) {
        this.#idCliente = idCliente;
    }

    getIdCliente() {
        return this.#idCliente;
    }

    setAnonima(anonima) {
        this.#anonima = anonima;
    }

    getAnonima() {
        return this.#anonima;
    }

    setCalificacionGeneral(calificacionGeneral) {
        this.#calificacionGeneral = calificacionGeneral;
    }

    getCalificacionGeneral() {
        return this.#calificacionGeneral;
    }

    setCalificacionTransporte(calificacionTransporte) {
        this.#calificacionTransporte = calificacionTransporte;
    }

    getCalificacionTransporte() {
        return this.#calificacionTransporte;
    }

    setCalificacionAlojamiento(calificacionAlojamiento) {
        this.#calificacionAlojamiento = calificacionAlojamiento;
    }

    getCalificacionAlojamiento() {
        return this.#calificacionAlojamiento;
    }

    setCalificacionItinerario(calificacionItinerario) {
        this.#calificacionItinerario = calificacionItinerario;
    }

    getCalificacionItinerario() {
        return this.#calificacionItinerario;
    }

    setComentario(comentario) {
        this.#comentario = comentario;
    }

    getComentario() {
        return this.#comentario;
    }

    setCategoria(categoria) {
        this.#categoria = categoria;
    }

    getCategoria() {
        return this.#categoria;
    }

    setFecha(fecha) {
        this.#fecha = fecha;
    }

    getFecha() {
        return this.#fecha;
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
            idReserva: this.#idReserva,
            idCliente: this.#idCliente,
            anonima: this.#anonima,
            calificacionGeneral: this.#calificacionGeneral,
            calificacionTransporte: this.#calificacionTransporte,
            calificacionAlojamiento: this.#calificacionAlojamiento,
            calificacionItinerario: this.#calificacionItinerario,
            comentario: this.#comentario,
            categoria: this.#categoria,
            fecha: this.#fecha,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Encuestas;
