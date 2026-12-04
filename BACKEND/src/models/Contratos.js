class Contratos {

    #id;
    #codigo;
    #idProveedor;
    #fechaInicio;
    #fechaFin;
    #condiciones;
    #valorPactado;
    #documentoUrl;
    #estado;
    #createdAt;
    #updatedAt;

    constructor(id, codigo, idProveedor, fechaInicio, fechaFin, condiciones, valorPactado, documentoUrl, estado, createdAt, updatedAt) {
        this.#id = id;
        this.#codigo = codigo;
        this.#idProveedor = idProveedor;
        this.#fechaInicio = fechaInicio;
        this.#fechaFin = fechaFin;
        this.#condiciones = condiciones;
        this.#valorPactado = valorPactado;
        this.#documentoUrl = documentoUrl;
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

    setCodigo(codigo) {
        this.#codigo = codigo;
    }

    getCodigo() {
        return this.#codigo;
    }

    setIdProveedor(idProveedor) {
        this.#idProveedor = idProveedor;
    }

    getIdProveedor() {
        return this.#idProveedor;
    }

    setFechaInicio(fechaInicio) {
        this.#fechaInicio = fechaInicio;
    }

    getFechaInicio() {
        return this.#fechaInicio;
    }

    setFechaFin(fechaFin) {
        this.#fechaFin = fechaFin;
    }

    getFechaFin() {
        return this.#fechaFin;
    }

    setCondiciones(condiciones) {
        this.#condiciones = condiciones;
    }

    getCondiciones() {
        return this.#condiciones;
    }

    setValorPactado(valorPactado) {
        this.#valorPactado = valorPactado;
    }

    getValorPactado() {
        return this.#valorPactado;
    }

    setDocumentoUrl(documentoUrl) {
        this.#documentoUrl = documentoUrl;
    }

    getDocumentoUrl() {
        return this.#documentoUrl;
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
            codigo: this.#codigo,
            idProveedor: this.#idProveedor,
            fechaInicio: this.#fechaInicio,
            fechaFin: this.#fechaFin,
            condiciones: this.#condiciones,
            valorPactado: this.#valorPactado,
            documentoUrl: this.#documentoUrl,
            estado: this.#estado,
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
    }
}

module.exports = Contratos;
