class Ventas {

    #id;
    #idReserva;
    #idUsuario;
    #monto;
    #saldo;
    #fechaVenta;
    #estado;
    #motivoAnulacion;
    #reembolsoPendiente;
    #reservaActiva;
    #createdAt;
    #updatedAt;

    constructor(id, idReserva, idUsuario, monto, saldo, fechaVenta, estado, motivoAnulacion, reembolsoPendiente, reservaActiva, createdAt, updatedAt) {
        this.#id = id;
        this.#idReserva = idReserva;
        this.#idUsuario = idUsuario;
        this.#monto = monto;
        this.#saldo = saldo;
        this.#fechaVenta = fechaVenta;
        this.#estado = estado;
        this.#motivoAnulacion = motivoAnulacion;
        this.#reembolsoPendiente = reembolsoPendiente;
        this.#reservaActiva = reservaActiva;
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

    setIdUsuario(idUsuario) {
        this.#idUsuario = idUsuario;
    }

    getIdUsuario() {
        return this.#idUsuario;
    }

    setMonto(monto) {
        this.#monto = monto;
    }

    getMonto() {
        return this.#monto;
    }

    setSaldo(saldo) {
        this.#saldo = saldo;
    }

    getSaldo() {
        return this.#saldo;
    }

    setFechaVenta(fechaVenta) {
        this.#fechaVenta = fechaVenta;
    }

    getFechaVenta() {
        return this.#fechaVenta;
    }

    setEstado(estado) {
        this.#estado = estado;
    }

    getEstado() {
        return this.#estado;
    }

    setMotivoAnulacion(motivoAnulacion) {
        this.#motivoAnulacion = motivoAnulacion;
    }

    getMotivoAnulacion() {
        return this.#motivoAnulacion;
    }

    setReembolsoPendiente(reembolsoPendiente) {
        this.#reembolsoPendiente = reembolsoPendiente;
    }

    getReembolsoPendiente() {
        return this.#reembolsoPendiente;
    }

    // Calculada por MySQL: id_reserva, o NULL si la venta está anulada.
    getReservaActiva() {
        return this.#reservaActiva;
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
            idUsuario: this.#idUsuario,
            monto: this.#monto,
            saldo: this.#saldo,
            fechaVenta: this.#fechaVenta,
            estado: this.#estado,
            motivoAnulacion: this.#motivoAnulacion,
            reembolsoPendiente: this.#reembolsoPendiente,
            reservaActiva: this.#reservaActiva,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Ventas;
