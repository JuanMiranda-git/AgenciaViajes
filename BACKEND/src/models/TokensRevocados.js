class TokensRevocados {

    #id;
    #jti;
    #idUsuario;
    #expiraEn;
    #createdAt;

    constructor(id, jti, idUsuario, expiraEn, createdAt) {
        this.#id = id;
        this.#jti = jti;
        this.#idUsuario = idUsuario;
        this.#expiraEn = expiraEn;
        this.#createdAt = createdAt;
    }

    setId(id) {
        this.#id = id;
    }

    getId() {
        return this.#id;
    }

    setJti(jti) {
        this.#jti = jti;
    }

    getJti() {
        return this.#jti;
    }

    setIdUsuario(idUsuario) {
        this.#idUsuario = idUsuario;
    }

    getIdUsuario() {
        return this.#idUsuario;
    }

    setExpiraEn(expiraEn) {
        this.#expiraEn = expiraEn;
    }

    getExpiraEn() {
        return this.#expiraEn;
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
            jti: this.#jti,
            idUsuario: this.#idUsuario,
            expiraEn: this.#expiraEn,
            createdAt: this.#createdAt
        };
    }
}

module.exports = TokensRevocados;
