class ProgramacionesTransporte {

    #id;
    #idTransporte;
    #idPaquete;
    #fechaHoraSalida;
    #puntoEncuentro;
    #fechaHoraRegreso;
    #cuposAsignados;
    #createdAt;
    #updatedAt;

    constructor(id, idTransporte, idPaquete, fechaHoraSalida, puntoEncuentro, fechaHoraRegreso, cuposAsignados, createdAt, updatedAt) {
        this.#id = id;
        this.#idTransporte = idTransporte;
        this.#idPaquete = idPaquete;
        this.#fechaHoraSalida = fechaHoraSalida;
        this.#puntoEncuentro = puntoEncuentro;
        this.#fechaHoraRegreso = fechaHoraRegreso;
        this.#cuposAsignados = cuposAsignados;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdTransporte(idTransporte) {
        this.#idTransporte = idTransporte;
    }

    getIdTransporte() {
        return this.#idTransporte;
    }

    setIdPaquete(idPaquete) {
        this.#idPaquete = idPaquete;
    }

    getIdPaquete() {
        return this.#idPaquete;
    }

    setFechaHoraSalida(fechaHoraSalida) {
        this.#fechaHoraSalida = fechaHoraSalida;
    }

    getFechaHoraSalida() {
        return this.#fechaHoraSalida;
    }

    setPuntoEncuentro(puntoEncuentro) {
        this.#puntoEncuentro = puntoEncuentro;
    }

    getPuntoEncuentro() {
        return this.#puntoEncuentro;
    }

    setFechaHoraRegreso(fechaHoraRegreso) {
        this.#fechaHoraRegreso = fechaHoraRegreso;
    }

    getFechaHoraRegreso() {
        return this.#fechaHoraRegreso;
    }

    setCuposAsignados(cuposAsignados) {
        this.#cuposAsignados = cuposAsignados;
    }

    getCuposAsignados() {
        return this.#cuposAsignados;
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
            idTransporte: this.#idTransporte,
            idPaquete: this.#idPaquete,
            fechaHoraSalida: this.#fechaHoraSalida,
            puntoEncuentro: this.#puntoEncuentro,
            fechaHoraRegreso: this.#fechaHoraRegreso,
            cuposAsignados: this.#cuposAsignados,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = ProgramacionesTransporte;
