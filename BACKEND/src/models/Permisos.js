class Permisos {

    #id;
    #idRol;
    #idModulo;
    #puedeVer;
    #puedeCrear;
    #puedeEditar;
    #puedeCambiarEstado;
    #estado;
    #createdAt;
    #updatedAt;

    constructor(id, idRol, idModulo, puedeVer, puedeCrear, puedeEditar, puedeCambiarEstado, estado, createdAt, updatedAt) {
        this.#id = id;
        this.#idRol = idRol;
        this.#idModulo = idModulo;
        this.#puedeVer = puedeVer;
        this.#puedeCrear = puedeCrear;
        this.#puedeEditar = puedeEditar;
        this.#puedeCambiarEstado = puedeCambiarEstado;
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

    setIdRol(idRol) {
        this.#idRol = idRol;
    }

    getIdRol() {
        return this.#idRol;
    }

    setIdModulo(idModulo) {
        this.#idModulo = idModulo;
    }

    getIdModulo() {
        return this.#idModulo;
    }

    setPuedeVer(puedeVer) {
        this.#puedeVer = puedeVer;
    }

    getPuedeVer() {
        return this.#puedeVer;
    }

    setPuedeCrear(puedeCrear) {
        this.#puedeCrear = puedeCrear;
    }

    getPuedeCrear() {
        return this.#puedeCrear;
    }

    setPuedeEditar(puedeEditar) {
        this.#puedeEditar = puedeEditar;
    }

    getPuedeEditar() {
        return this.#puedeEditar;
    }

    setPuedeCambiarEstado(puedeCambiarEstado) {
        this.#puedeCambiarEstado = puedeCambiarEstado;
    }

    getPuedeCambiarEstado() {
        return this.#puedeCambiarEstado;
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
            idRol: this.#idRol,
            idModulo: this.#idModulo,
            puedeVer: this.#puedeVer,
            puedeCrear: this.#puedeCrear,
            puedeEditar: this.#puedeEditar,
            puedeCambiarEstado: this.#puedeCambiarEstado,
            estado: this.#estado,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Permisos;
