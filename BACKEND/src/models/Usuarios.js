class Usuarios {

    #id;
    #nombreCompleto;
    #correo;
    #contrasenaHash;
    #idRol;
    #estado;
    #observacion;
    #ultimoAcceso;
    #intentosFallidos;
    #bloqueadoHasta;
    #createdAt;
    #updatedAt;

    constructor(id, nombreCompleto, correo, contrasenaHash, idRol, estado, observacion, ultimoAcceso, intentosFallidos, bloqueadoHasta, createdAt, updatedAt) {
        this.#id = id;
        this.#nombreCompleto = nombreCompleto;
        this.#correo = correo;
        this.#contrasenaHash = contrasenaHash;
        this.#idRol = idRol;
        this.#estado = estado;
        this.#observacion = observacion;
        this.#ultimoAcceso = ultimoAcceso;
        this.#intentosFallidos = intentosFallidos;
        this.#bloqueadoHasta = bloqueadoHasta;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setNombreCompleto(nombreCompleto) {
        this.#nombreCompleto = nombreCompleto;
    }

    getNombreCompleto() {
        return this.#nombreCompleto;
    }

    setCorreo(correo) {
        this.#correo = correo;
    }

    getCorreo() {
        return this.#correo;
    }

    setContrasenaHash(contrasenaHash) {
        this.#contrasenaHash = contrasenaHash;
    }

    getContrasenaHash() {
        return this.#contrasenaHash;
    }

    setIdRol(idRol) {
        this.#idRol = idRol;
    }

    getIdRol() {
        return this.#idRol;
    }

    setEstado(estado) {
        this.#estado = estado;
    }

    getEstado() {
        return this.#estado;
    }

    setObservacion(observacion) {
        this.#observacion = observacion;
    }

    getObservacion() {
        return this.#observacion;
    }

    setUltimoAcceso(ultimoAcceso) {
        this.#ultimoAcceso = ultimoAcceso;
    }

    getUltimoAcceso() {
        return this.#ultimoAcceso;
    }

    setIntentosFallidos(intentosFallidos) {
        this.#intentosFallidos = intentosFallidos;
    }

    getIntentosFallidos() {
        return this.#intentosFallidos;
    }

    setBloqueadoHasta(bloqueadoHasta) {
        this.#bloqueadoHasta = bloqueadoHasta;
    }

    getBloqueadoHasta() {
        return this.#bloqueadoHasta;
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

    // El hash nunca se expone en respuestas (RNF-SEG-02).
    toJSON() {
        return {
            id: this.#id,
            nombreCompleto: this.#nombreCompleto,
            correo: this.#correo,
            idRol: this.#idRol,
            estado: this.#estado,
            observacion: this.#observacion,
            ultimoAcceso: this.#ultimoAcceso,
            intentosFallidos: this.#intentosFallidos,
            bloqueadoHasta: this.#bloqueadoHasta,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Usuarios;
