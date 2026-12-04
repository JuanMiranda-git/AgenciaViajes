class InformesDesempeno {

    #id;
    #titulo;
    #periodoInicio;
    #periodoFin;
    #metricas;
    #recomendaciones;
    #idUsuario;
    #fechaGeneracion;
    #createdAt;
    #updatedAt;

    constructor(id, titulo, periodoInicio, periodoFin, metricas, recomendaciones, idUsuario, fechaGeneracion, createdAt, updatedAt) {
        this.#id = id;
        this.#titulo = titulo;
        this.#periodoInicio = periodoInicio;
        this.#periodoFin = periodoFin;
        this.#metricas = metricas;
        this.#recomendaciones = recomendaciones;
        this.#idUsuario = idUsuario;
        this.#fechaGeneracion = fechaGeneracion;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setTitulo(titulo) {
        this.#titulo = titulo;
    }

    getTitulo() {
        return this.#titulo;
    }

    setPeriodoInicio(periodoInicio) {
        this.#periodoInicio = periodoInicio;
    }

    getPeriodoInicio() {
        return this.#periodoInicio;
    }

    setPeriodoFin(periodoFin) {
        this.#periodoFin = periodoFin;
    }

    getPeriodoFin() {
        return this.#periodoFin;
    }

    setMetricas(metricas) {
        this.#metricas = metricas;
    }

    getMetricas() {
        return this.#metricas;
    }

    setRecomendaciones(recomendaciones) {
        this.#recomendaciones = recomendaciones;
    }

    getRecomendaciones() {
        return this.#recomendaciones;
    }

    setIdUsuario(idUsuario) {
        this.#idUsuario = idUsuario;
    }

    getIdUsuario() {
        return this.#idUsuario;
    }

    setFechaGeneracion(fechaGeneracion) {
        this.#fechaGeneracion = fechaGeneracion;
    }

    getFechaGeneracion() {
        return this.#fechaGeneracion;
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
            titulo: this.#titulo,
            periodoInicio: this.#periodoInicio,
            periodoFin: this.#periodoFin,
            metricas: this.#metricas,
            recomendaciones: this.#recomendaciones,
            idUsuario: this.#idUsuario,
            fechaGeneracion: this.#fechaGeneracion,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = InformesDesempeno;
