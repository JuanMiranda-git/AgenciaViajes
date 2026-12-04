class Pasajeros {

    #id;
    #idReserva;
    #nombreCompleto;
    #tipoDocumento;
    #numeroDocumento;
    #fechaNacimiento;
    #telefono;
    #esPrincipal;
    #createdAt;
    #updatedAt;

    constructor(id, idReserva, nombreCompleto, tipoDocumento, numeroDocumento, fechaNacimiento, telefono, esPrincipal, createdAt, updatedAt) {
        this.#id = id;
        this.#idReserva = idReserva;
        this.#nombreCompleto = nombreCompleto;
        this.#tipoDocumento = tipoDocumento;
        this.#numeroDocumento = numeroDocumento;
        this.#fechaNacimiento = fechaNacimiento;
        this.#telefono = telefono;
        this.#esPrincipal = esPrincipal;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdReserva(idReserva) {
        this.#idReserva = idReserva;
    }

    getIdReserva() {
        return this.#idReserva;
    }

    setNombreCompleto(nombreCompleto) {
        this.#nombreCompleto = nombreCompleto;
    }

    getNombreCompleto() {
        return this.#nombreCompleto;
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

    setFechaNacimiento(fechaNacimiento) {
        this.#fechaNacimiento = fechaNacimiento;
    }

    getFechaNacimiento() {
        return this.#fechaNacimiento;
    }

    setTelefono(telefono) {
        this.#telefono = telefono;
    }

    getTelefono() {
        return this.#telefono;
    }

    setEsPrincipal(esPrincipal) {
        this.#esPrincipal = esPrincipal;
    }

    getEsPrincipal() {
        return this.#esPrincipal;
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
            idReserva: this.#idReserva,
            nombreCompleto: this.#nombreCompleto,
            tipoDocumento: this.#tipoDocumento,
            numeroDocumento: this.#numeroDocumento,
            fechaNacimiento: this.#fechaNacimiento,
            telefono: this.#telefono,
            esPrincipal: this.#esPrincipal,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Pasajeros;
