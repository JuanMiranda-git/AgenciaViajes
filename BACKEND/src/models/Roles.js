class Roles {

    #id;
    #nombre;
    #descripcion;
    #estado;

    constructor(id, nombre, descripcion, estado) {
        this.#id = id;
        this.#nombre = nombre;
        this.#descripcion = descripcion;
        this.#estado = estado;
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

    setEstado(estado) {
        this.#estado = estado;
    }

    getEstado() {
        return this.#estado;
    }

    toJSON() {
        return {
            id: this.#id,
            nombre: this.#nombre,
            descripcion: this.#descripcion,
            estado: this.#estado
        };
    }
}

module.exports = Roles;