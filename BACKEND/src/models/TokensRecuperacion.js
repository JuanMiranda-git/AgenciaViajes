class TokensRecuperacion {

    #id;
    #idUsuario;
    #tokenHash;
    #expiraEn;
    #usado;
    #createdAt;

    constructor(id, idUsuario, tokenHash, expiraEn, usado, createdAt) {
        this.#id = id;
        this.#idUsuario = idUsuario;
        this.#tokenHash = tokenHash;
        this.#expiraEn = expiraEn;
        this.#usado = usado;
        this.#createdAt = createdAt;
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

    setTokenHash(tokenHash) {
        this.#tokenHash = tokenHash;
    }

    getTokenHash() {
        return this.#tokenHash;
    }

    setExpiraEn(expiraEn) {
        this.#expiraEn = expiraEn;
    }

    getExpiraEn() {
        return this.#expiraEn;
    }

    setUsado(usado) {
        this.#usado = usado;
    }

    getUsado() {
        return this.#usado;
    }

    setCreatedAt(createdAt) {
        this.#createdAt = createdAt;
    }

    getCreatedAt() {
        return this.#createdAt;
    }

    toJSON() {
        return {
            id: this.#id,
            idUsuario: this.#idUsuario,
            tokenHash: this.#tokenHash,
            expiraEn: this.#expiraEn,
            usado: this.#usado,
            createdAt: this.#createdAt
        };
    }
}

module.exports = TokensRecuperacion;
