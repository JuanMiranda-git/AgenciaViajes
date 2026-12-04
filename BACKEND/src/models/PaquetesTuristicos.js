class PaquetesTuristicos {

    #id;
    #nombre;
    #descripcion;
    #destinoPrincipal;
    #tipoDestino;
    #precioBase;
    #fechaInicio;
    #fechaFin;
    #capacidadMaxima;
    #estado;
    #createdAt;
    #updatedAt;
    #idDestino;
    #latitud;
    #longitud;
    #zonaHoraria;

    constructor(id, nombre, descripcion, destinoPrincipal, tipoDestino, precioBase, fechaInicio, fechaFin, capacidadMaxima, estado, createdAt, updatedAt, idDestino = null, latitud = null, longitud = null, zonaHoraria = null) {
        this.#id = id;
        this.#nombre = nombre;
        this.#descripcion = descripcion;
        this.#destinoPrincipal = destinoPrincipal;
        this.#tipoDestino = tipoDestino;
        this.#precioBase = precioBase;
        this.#fechaInicio = fechaInicio;
        this.#fechaFin = fechaFin;
        this.#capacidadMaxima = capacidadMaxima;
        this.#estado = estado;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
        this.#idDestino = idDestino;
        this.#latitud = latitud;
        this.#longitud = longitud;
        this.#zonaHoraria = zonaHoraria;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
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

    setDestinoPrincipal(destinoPrincipal) {
        this.#destinoPrincipal = destinoPrincipal;
    }

    getDestinoPrincipal() {
        return this.#destinoPrincipal;
    }

    setTipoDestino(tipoDestino) {
        this.#tipoDestino = tipoDestino;
    }

    getTipoDestino() {
        return this.#tipoDestino;
    }

    setPrecioBase(precioBase) {
        this.#precioBase = precioBase;
    }

    getPrecioBase() {
        return this.#precioBase;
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

    setCapacidadMaxima(capacidadMaxima) {
        this.#capacidadMaxima = capacidadMaxima;
    }

    getCapacidadMaxima() {
        return this.#capacidadMaxima;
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

    setIdDestino(idDestino) {
        this.#idDestino = idDestino;
    }

    getIdDestino() {
        return this.#idDestino;
    }

    setLatitud(latitud) {
        this.#latitud = latitud;
    }

    getLatitud() {
        return this.#latitud;
    }

    setLongitud(longitud) {
        this.#longitud = longitud;
    }

    getLongitud() {
        return this.#longitud;
    }

    setZonaHoraria(zonaHoraria) {
        this.#zonaHoraria = zonaHoraria;
    }

    getZonaHoraria() {
        return this.#zonaHoraria;
    }

    toJSON() {
        return {
            id: this.#id,
            nombre: this.#nombre,
            descripcion: this.#descripcion,
            destinoPrincipal: this.#destinoPrincipal,
            tipoDestino: this.#tipoDestino,
            precioBase: this.#precioBase,
            fechaInicio: this.#fechaInicio,
            fechaFin: this.#fechaFin,
            capacidadMaxima: this.#capacidadMaxima,
            estado: this.#estado,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt,
            // Campos aditivos de compatibilidad (decision v3).
            idDestino: this.#idDestino,
            latitud: this.#latitud,
            longitud: this.#longitud,
            zonaHoraria: this.#zonaHoraria
        };
    }
}

module.exports = PaquetesTuristicos;
