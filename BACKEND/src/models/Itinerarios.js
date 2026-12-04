class Itinerarios {

    #id;
    #idPaquete;
    #nombre;
    #descripcion;
    #tipo;
    #fechaInicio;
    #fechaFin;
    #duracionDias;
    #precioPersona;
    #estado;
    #createdAt;
    #updatedAt;

    constructor(id, idPaquete, nombre, descripcion, tipo, fechaInicio, fechaFin, duracionDias, precioPersona, estado, createdAt, updatedAt) {
        this.#id = id;
        this.#idPaquete = idPaquete;
        this.#nombre = nombre;
        this.#descripcion = descripcion;
        this.#tipo = tipo;
        this.#fechaInicio = fechaInicio;
        this.#fechaFin = fechaFin;
        this.#duracionDias = duracionDias;
        this.#precioPersona = precioPersona;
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

    setIdPaquete(idPaquete) {
        this.#idPaquete = idPaquete;
    }

    getIdPaquete() {
        return this.#idPaquete;
    }

    setNombre(nombre) {
        this.#nombre = nombre;
    }

    getNombre() {
        return this.#nombre;
    }

    setDescripcion(descripcion) {
        this.#descripcion = descripcion;
    }

    getDescripcion() {
        return this.#descripcion;
    }

    setTipo(tipo) {
        this.#tipo = tipo;
    }

    getTipo() {
        return this.#tipo;
    }

    setFechaInicio(fechaInicio) {
        this.#fechaInicio = fechaInicio;
    }

    getFechaInicio() {
        return this.#fechaInicio;
    }

    setFechaFin(fechaFin) {
        this.#fechaFin = fechaFin;
    }

    getFechaFin() {
        return this.#fechaFin;
    }

    // Calculada por MySQL como DATEDIFF(fecha_fin, fecha_inicio) + 1.
    getDuracionDias() {
        return this.#duracionDias;
    }

    setPrecioPersona(precioPersona) {
        this.#precioPersona = precioPersona;
    }

    getPrecioPersona() {
        return this.#precioPersona;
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
            idPaquete: this.#idPaquete,
            nombre: this.#nombre,
            descripcion: this.#descripcion,
            tipo: this.#tipo,
            fechaInicio: this.#fechaInicio,
            fechaFin: this.#fechaFin,
            duracionDias: this.#duracionDias,
            precioPersona: this.#precioPersona,
            estado: this.#estado,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Itinerarios;
