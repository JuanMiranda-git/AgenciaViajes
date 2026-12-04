class Pagos {

    #id;
    #idVenta;
    #metodo;
    #valor;
    #referencia;
    #resultado;
    #motivoRechazo;
    #comprobanteNumero;
    #fecha;
    #createdAt;
    #updatedAt;

    constructor(id, idVenta, metodo, valor, referencia, resultado, motivoRechazo, comprobanteNumero, fecha, createdAt, updatedAt) {
        this.#id = id;
        this.#idVenta = idVenta;
        this.#metodo = metodo;
        this.#valor = valor;
        this.#referencia = referencia;
        this.#resultado = resultado;
        this.#motivoRechazo = motivoRechazo;
        this.#comprobanteNumero = comprobanteNumero;
        this.#fecha = fecha;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setIdVenta(idVenta) {
        this.#idVenta = idVenta;
    }

    getIdVenta() {
        return this.#idVenta;
    }

    setMetodo(metodo) {
        this.#metodo = metodo;
    }

    getMetodo() {
        return this.#metodo;
    }

    setValor(valor) {
        this.#valor = valor;
    }

    getValor() {
        return this.#valor;
    }

    setReferencia(referencia) {
        this.#referencia = referencia;
    }

    getReferencia() {
        return this.#referencia;
    }

    setResultado(resultado) {
        this.#resultado = resultado;
    }

    getResultado() {
        return this.#resultado;
    }

    setMotivoRechazo(motivoRechazo) {
        this.#motivoRechazo = motivoRechazo;
    }

    getMotivoRechazo() {
        return this.#motivoRechazo;
    }

    setComprobanteNumero(comprobanteNumero) {
        this.#comprobanteNumero = comprobanteNumero;
    }

    getComprobanteNumero() {
        return this.#comprobanteNumero;
    }

    setFecha(fecha) {
        this.#fecha = fecha;
    }

    getFecha() {
        return this.#fecha;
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
            idVenta: this.#idVenta,
            metodo: this.#metodo,
            valor: this.#valor,
            referencia: this.#referencia,
            resultado: this.#resultado,
            motivoRechazo: this.#motivoRechazo,
            comprobanteNumero: this.#comprobanteNumero,
            fecha: this.#fecha,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Pagos;
