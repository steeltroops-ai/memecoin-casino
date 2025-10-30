// Mock for @coral-xyz/anchor

export class Program {
    constructor() {
        this.methods = {};
    }
}

export class AnchorProvider {
    constructor() {
        this.connection = {};
        this.wallet = {};
    }
}

export const setProvider = jest.fn();
export const getProvider = jest.fn(() => new AnchorProvider());
export const workspace = {};
export const web3 = {
    PublicKey: class {
        constructor(value) {
            this.value = value;
        }
        toString() {
            return this.value;
        }
    },
    Connection: class {
        constructor() { }
    }
};