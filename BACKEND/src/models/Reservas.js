class Reservas {

    #id;
    #codigo;
    #idCliente;
    #idPaquete;
    #idProgramacion;
    #idUsuario;
    #valorTotal;
    #estado;
    #documentacionCompleta;
    #motivoCancelacion;
    #createdAt;
    #updatedAt;

    constructor(id, codigo, idCliente, idPaquete, idProgramacion, idUsuario, valorTotal, estado, documentacionCompleta, motivoCancelacion, createdAt, updatedAt) {
        this.#id = id;
        this.#codigo = codigo;
        this.#idCliente = idCliente;
        this.#idPaquete = idPaquete;
        this.#idProgramacion = idProgramacion;
        this.#idUsuario = idUsuario;
        this.#valorTotal = valorTotal;
        this.#estado = estado;
        this.#documentacionCompleta = documentacionCompleta;
        this.#motivoCancelacion = motivoCancelacion;
        this.#createdAt = createdAt;
        this.#updatedAt = updatedAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setCodigo(codigo) {
        this.#codigo = codigo;
    }

    getCodigo() {
        return this.#codigo;
    }

    setIdCliente(idCliente) {
        this.#idCliente = idCliente;
    }

    getIdCliente() {
        return this.#idCliente;
    }

    setIdPaquete(idPaquete) {
        this.#idPaquete = idPaquete;
    }

    getIdPaquete() {
        return this.#idPaquete;
    }

    setIdProgramacion(idProgramacion) {
        this.#idProgramacion = idProgramacion;
    }

    getIdProgramacion() {
        return this.#idProgramacion;
    }

    setIdUsuario(idUsuario) {
        this.#idUsuario = idUsuario;
    }

    getIdUsuario() {
        return this.#idUsuario;
    }

    setValorTotal(valorTotal) {
        this.#valorTotal = valorTotal;
    }

    getValorTotal() {
        return this.#valorTotal;
    }

    setEstado(estado) {
        this.#estado = estado;
    }

    getEstado() {
        return this.#estado;
    }

    setDocumentacionCompleta(documentacionCompleta) {
        this.#documentacionCompleta = documentacionCompleta;
    }

    getDocumentacionCompleta() {
        return this.#documentacionCompleta;
    }

    setMotivoCancelacion(motivoCancelacion) {
        this.#motivoCancelacion = motivoCancelacion;
    }

    getMotivoCancelacion() {
        return this.#motivoCancelacion;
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
            codigo: this.#codigo,
            idCliente: this.#idCliente,
            idPaquete: this.#idPaquete,
            idProgramacion: this.#idProgramacion,
            idUsuario: this.#idUsuario,
            valorTotal: this.#valorTotal,
            estado: this.#estado,
            documentacionCompleta: this.#documentacionCompleta,
            motivoCancelacion: this.#motivoCancelacion,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Reservas;
