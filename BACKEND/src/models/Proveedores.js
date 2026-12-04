class Proveedores {

    #id;
    #nombre;
    #nit;
    #tipo;
    #rnt;
    #contactoNombre;
    #telefono;
    #correo;
    #direccion;
    #ciudad;
    #estado;
    #createdAt;
    #updatedAt;

    constructor(id, nombre, nit, tipo, rnt, contactoNombre, telefono, correo, direccion, ciudad, estado, createdAt, updatedAt) {
        this.#id = id;
        this.#nombre = nombre;
        this.#nit = nit;
        this.#tipo = tipo;
        this.#rnt = rnt;
        this.#contactoNombre = contactoNombre;
        this.#telefono = telefono;
        this.#correo = correo;
        this.#direccion = direccion;
        this.#ciudad = ciudad;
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

    setNombre(nombre) {
        this.#nombre = nombre;
    }

    getNombre() {
        return this.#nombre;
    }

    setNit(nit) {
        this.#nit = nit;
    }

    getNit() {
        return this.#nit;
    }

    setTipo(tipo) {
        this.#tipo = tipo;
    }

    getTipo() {
        return this.#tipo;
    }

    setRnt(rnt) {
        this.#rnt = rnt;
    }

    getRnt() {
        return this.#rnt;
    }

    setContactoNombre(contactoNombre) {
        this.#contactoNombre = contactoNombre;
    }

    getContactoNombre() {
        return this.#contactoNombre;
    }

    setTelefono(telefono) {
        this.#telefono = telefono;
    }

    getTelefono() {
        return this.#telefono;
    }

    setCorreo(correo) {
        this.#correo = correo;
    }

    getCorreo() {
        return this.#correo;
    }

    setDireccion(direccion) {
        this.#direccion = direccion;
    }

    getDireccion() {
        return this.#direccion;
    }

    setCiudad(ciudad) {
        this.#ciudad = ciudad;
    }

    getCiudad() {
        return this.#ciudad;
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
            nombre: this.#nombre,
            nit: this.#nit,
            tipo: this.#tipo,
            rnt: this.#rnt,
            contactoNombre: this.#contactoNombre,
            telefono: this.#telefono,
            correo: this.#correo,
            direccion: this.#direccion,
            ciudad: this.#ciudad,
            estado: this.#estado,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Proveedores;
