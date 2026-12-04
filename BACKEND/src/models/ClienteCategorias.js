class ClienteCategorias {

    #idCliente;
    #idCategoria;
    #createdAt;

    constructor(idCliente, idCategoria, createdAt) {
        this.#idCliente = idCliente;
        this.#idCategoria = idCategoria;
        this.#createdAt = createdAt;
    }

    setIdCliente(idCliente) {
        this.#idCliente = idCliente;
    }

    getIdCliente() {
        return this.#idCliente;
    }

    setIdCategoria(idCategoria) {
        this.#idCategoria = idCategoria;
    }

    getIdCategoria() {
        return this.#idCategoria;
    }

    setCreatedAt(createdAt) {
        this.#createdAt = createdAt;
    }

    getCreatedAt() {
        return this.#createdAt;
    }

    toJSON() {
        return {
            idCliente: this.#idCliente,
            idCategoria: this.#idCategoria,
            createdAt: this.#createdAt
        };
    }
}

module.exports = ClienteCategorias;
