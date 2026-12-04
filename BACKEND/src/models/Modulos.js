class Modulos {

    #id;
    #nombre;
    #ruta;
    #estado;

    constructor(id, nombre, ruta, estado){
        this.#id = id;
        this.#nombre = nombre;
        this.#ruta = ruta;
        this.#estado =estado;
    }

    getId(){
        return this.#id;
    }

    setId(id){
        this.#id = id;
    }

    getNombre(){
        return this.#nombre;
    }

    setNombre(nombre){
        this.#nombre = nombre;
    }

    getRuta(){
        return this.#ruta;
    }

    setRuta(ruta){
        this.#ruta = ruta;
    }

    getEstado(){
        return this.#estado;
    }

    setEstado(estado){
        this.#estado = estado;
    }

    toJSON () {
        return{
            id: this.#id,
            nombre: this.#nombre,
            ruta: this.#ruta,
            estado: this.estado
        };
    }
}

module.exports = Modulos;