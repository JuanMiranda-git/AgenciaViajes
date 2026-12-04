class Clientes {

    #id;
    #idUsuario;
    #tipoDocumento;
    #numeroDocumento;
    #nombreCompleto;
    #correo;
    #celular;
    #fechaNacimiento;
    #ciudad;
    #preferencias;
    #aceptaTratamientoDatos;
    #fechaAceptacion;
    #createdAt;
    #updatedAt;

    constructor(id, idUsuario, tipoDocumento, numeroDocumento, nombreCompleto, correo, celular, fechaNacimiento, ciudad, preferencias, aceptaTratamientoDatos, fechaAceptacion, createdAt, updatedAt) {
        this.#id = id;
        this.#idUsuario = idUsuario;
        this.#tipoDocumento = tipoDocumento;
        this.#numeroDocumento = numeroDocumento;
        this.#nombreCompleto = nombreCompleto;
        this.#correo = correo;
        this.#celular = celular;
        this.#fechaNacimiento = fechaNacimiento;
        this.#ciudad = ciudad;
        this.#preferencias = preferencias;
        this.#aceptaTratamientoDatos = aceptaTratamientoDatos;
        this.#fechaAceptacion = fechaAceptacion;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdUsuario(idUsuario) {
        this.#idUsuario = idUsuario;
    }

    getIdUsuario() {
        return this.#idUsuario;
    }

    setTipoDocumento(tipoDocumento) {
        this.#tipoDocumento = tipoDocumento;
    }

    getTipoDocumento() {
        return this.#tipoDocumento;
    }

    setNumeroDocumento(numeroDocumento) {
        this.#numeroDocumento = numeroDocumento;
    }

    getNumeroDocumento() {
        return this.#numeroDocumento;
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

    setCelular(celular) {
        this.#celular = celular;
    }

    getCelular() {
        return this.#celular;
    }

    setFechaNacimiento(fechaNacimiento) {
        this.#fechaNacimiento = fechaNacimiento;
    }

    getFechaNacimiento() {
        return this.#fechaNacimiento;
    }

    setCiudad(ciudad) {
        this.#ciudad = ciudad;
    }

    getCiudad() {
        return this.#ciudad;
    }

    setPreferencias(preferencias) {
        this.#preferencias = preferencias;
    }

    getPreferencias() {
        return this.#preferencias;
    }

    setAceptaTratamientoDatos(aceptaTratamientoDatos) {
        this.#aceptaTratamientoDatos = aceptaTratamientoDatos;
    }

    getAceptaTratamientoDatos() {
        return this.#aceptaTratamientoDatos;
    }

    setFechaAceptacion(fechaAceptacion) {
        this.#fechaAceptacion = fechaAceptacion;
    }

    getFechaAceptacion() {
        return this.#fechaAceptacion;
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
            idUsuario: this.#idUsuario,
            tipoDocumento: this.#tipoDocumento,
            numeroDocumento: this.#numeroDocumento,
            nombreCompleto: this.#nombreCompleto,
            correo: this.#correo,
            celular: this.#celular,
            fechaNacimiento: this.#fechaNacimiento,
            ciudad: this.#ciudad,
            preferencias: this.#preferencias,
            aceptaTratamientoDatos: this.#aceptaTratamientoDatos,
            fechaAceptacion: this.#fechaAceptacion,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Clientes;
