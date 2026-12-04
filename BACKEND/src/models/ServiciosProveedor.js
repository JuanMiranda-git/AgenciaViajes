class ServiciosProveedor {

    #id;
    #idProveedor;
    #nombre;
    #tipo;
    #tarifa;
    #unidad;
    #estado;
    #createdAt;
    #updatedAt;

    constructor(id, idProveedor, nombre, tipo, tarifa, unidad, estado, createdAt, updatedAt) {
        this.#id = id;
        this.#idProveedor = idProveedor;
        this.#nombre = nombre;
        this.#tipo = tipo;
        this.#tarifa = tarifa;
        this.#unidad = unidad;
        this.#estado = estado;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdProveedor(idProveedor) {
        this.#idProveedor = idProveedor;
    }

    getIdProveedor() {
        return this.#idProveedor;
    }

    setNombre(nombre) {
        this.#nombre = nombre;
    }

    getNombre() {
        return this.#nombre;
    }

    setTipo(tipo) {
        this.#tipo = tipo;
    }

    getTipo() {
        return this.#tipo;
    }

    setTarifa(tarifa) {
        this.#tarifa = tarifa;
    }

    getTarifa() {
        return this.#tarifa;
    }

    setUnidad(unidad) {
        this.#unidad = unidad;
    }

    getUnidad() {
        return this.#unidad;
    }

    setEstado(estado) {
        this.#estado = estado;
    }

    getEstado() {
        return this.#estado;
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
            idProveedor: this.#idProveedor,
            nombre: this.#nombre,
            tipo: this.#tipo,
            tarifa: this.#tarifa,
            unidad: this.#unidad,
            estado: this.#estado,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = ServiciosProveedor;
