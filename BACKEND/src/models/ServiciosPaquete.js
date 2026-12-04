class ServiciosPaquete {

    #id;
    #idPaquete;
    #tipo;
    #idServicioProveedor;
    #descripcion;
    #precioIncluido;
    #createdAt;
    #updatedAt;

    constructor(id, idPaquete, tipo, idServicioProveedor, descripcion, precioIncluido, createdAt, updatedAt) {
        this.#id = id;
        this.#idPaquete = idPaquete;
        this.#tipo = tipo;
        this.#idServicioProveedor = idServicioProveedor;
        this.#descripcion = descripcion;
        this.#precioIncluido = precioIncluido;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdPaquete(idPaquete) {
        this.#idPaquete = idPaquete;
    }

    getIdPaquete() {
        return this.#idPaquete;
    }

    setTipo(tipo) {
        this.#tipo = tipo;
    }

    getTipo() {
        return this.#tipo;
    }

    setIdServicioProveedor(idServicioProveedor) {
        this.#idServicioProveedor = idServicioProveedor;
    }

    getIdServicioProveedor() {
        return this.#idServicioProveedor;
    }

    setDescripcion(descripcion) {
        this.#descripcion = descripcion;
    }

    getDescripcion() {
        return this.#descripcion;
    }

    setPrecioIncluido(precioIncluido) {
        this.#precioIncluido = precioIncluido;
    }

    getPrecioIncluido() {
        return this.#precioIncluido;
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
            idPaquete: this.#idPaquete,
            tipo: this.#tipo,
            idServicioProveedor: this.#idServicioProveedor,
            descripcion: this.#descripcion,
            precioIncluido: this.#precioIncluido,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = ServiciosPaquete;
