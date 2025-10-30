// Mock for @solana/web3.js

export class PublicKey {
  constructor(value) {
    this.value = value;
  }

  toString() {
    return this.value;
  }

  toBase58() {
    return this.value;
  }
}

export class Connection {
  constructor(endpoint) {
    this.endpoint = endpoint;
  }

  getBalance() {
    return Promise.resolve(1000000000); // 1 SOL in lamports
  }

  getAccountInfo() {
    return Promise.resolve(null);
  }
}

export const LAMPORTS_PER_SOL = 1000000000;

export const SystemProgram = {
  transfer: jest.fn(),
  createAccount: jest.fn(),
};

export const Transaction = class {
  constructor() {
    this.instructions = [];
  }

  add(instruction) {
    this.instructions.push(instruction);
    return this;
  }
};