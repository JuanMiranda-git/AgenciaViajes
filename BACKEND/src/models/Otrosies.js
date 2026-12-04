class Otrosies {

    #id;
    #idContrato;
    #numero;
    #fecha;
    #descripcion;
    #nuevaFechaFin;
    #documentoUrl;
    #createdAt;
    #updatedAt;

    constructor(id, idContrato, numero, fecha, descripcion, nuevaFechaFin, documentoUrl, createdAt, updatedAt) {
        this.#id = id;
        this.#idContrato = idContrato;
        this.#numero = numero;
        this.#fecha = fecha;
        this.#descripcion = descripcion;
        this.#nuevaFechaFin = nuevaFechaFin;
        this.#documentoUrl = documentoUrl;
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

    setNumero(numero) {
        this.#numero = numero;
    }

    getNumero() {
        return this.#numero;
    }

    setFecha(fecha) {
        this.#fecha = fecha;
    }

    getFecha() {
        return this.#fecha;
    }

    setDescripcion(descripcion) {
        this.#descripcion = descripcion;
    }

    getDescripcion() {
        return this.#descripcion;
    }

    setNuevaFechaFin(nuevaFechaFin) {
        this.#nuevaFechaFin = nuevaFechaFin;
    }

    getNuevaFechaFin() {
        return this.#nuevaFechaFin;
    }

    setDocumentoUrl(documentoUrl) {
        this.#documentoUrl = documentoUrl;
    }

    getDocumentoUrl() {
        return this.#documentoUrl;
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
            numero: this.#numero,
            fecha: this.#fecha,
            descripcion: this.#descripcion,
            nuevaFechaFin: this.#nuevaFechaFin,
            documentoUrl: this.#documentoUrl,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Otrosies;
