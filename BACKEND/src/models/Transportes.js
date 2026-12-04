class Transportes {

    #id;
    #idProveedor;
    #tipoVehiculo;
    #placaOCodigo;
    #capacidad;
    #disponibilidad;
    #estado;
    #createdAt;
    #updatedAt;

    constructor(id, idProveedor, tipoVehiculo, placaOCodigo, capacidad, disponibilidad, estado, createdAt, updatedAt) {
        this.#id = id;
        this.#idProveedor = idProveedor;
        this.#tipoVehiculo = tipoVehiculo;
        this.#placaOCodigo = placaOCodigo;
        this.#capacidad = capacidad;
        this.#disponibilidad = disponibilidad;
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

    setTipoVehiculo(tipoVehiculo) {
        this.#tipoVehiculo = tipoVehiculo;
    }

    getTipoVehiculo() {
        return this.#tipoVehiculo;
    }

    setPlacaOCodigo(placaOCodigo) {
        this.#placaOCodigo = placaOCodigo;
    }

    getPlacaOCodigo() {
        return this.#placaOCodigo;
    }

    setCapacidad(capacidad) {
        this.#capacidad = capacidad;
    }

    getCapacidad() {
        return this.#capacidad;
    }

    setDisponibilidad(disponibilidad) {
        this.#disponibilidad = disponibilidad;
    }

    getDisponibilidad() {
        return this.#disponibilidad;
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
            tipoVehiculo: this.#tipoVehiculo,
            placaOCodigo: this.#placaOCodigo,
            capacidad: this.#capacidad,
            disponibilidad: this.#disponibilidad,
            estado: this.#estado,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Transportes;
