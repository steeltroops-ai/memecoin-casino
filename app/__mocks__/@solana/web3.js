class MockPublicKey {
  constructor(value = '11111111111111111111111111111112') {
    this.value = value;
  }

  toString() {
    return this.value;
  }

  toBase58() {
    return this.value;
  }

  equals(other) {
    return this.value === other?.value;
  }

  static isOnCurve() {
    return true;
  }
}

class MockConnection {
  constructor() {
    this.getAccountInfo = jest.fn().mockResolvedValue(null);
    this.getBalance = jest.fn().mockResolvedValue(0);
    this.getLatestBlockhash = jest.fn().mockResolvedValue({
      blockhash: 'mock-blockhash',
      lastValidBlockHeight: 123456
    });
    this.sendTransaction = jest.fn().mockResolvedValue('mock-signature');
    this.confirmTransaction = jest.fn().mockResolvedValue({ value: { err: null } });
  }
}

class MockKeypair {
  constructor() {
    this.publicKey = new MockPublicKey();
    this.secretKey = new Uint8Array(64);
  }

  static generate() {
    return new MockKeypair();
  }
}

class MockTransaction {
  constructor() {
    this.instructions = [];
    this.signatures = [];
  }

  add() {
    return this;
  }
}

module.exports = {
  PublicKey: MockPublicKey,
  Connection: MockConnection,
  Keypair: MockKeypair,
  Transaction: MockTransaction,
  SystemProgram: {
    createAccount: jest.fn(() => ({})),
    transfer: jest.fn(() => ({})),
  },
  LAMPORTS_PER_SOL: 1000000000,
  clusterApiUrl: jest.fn(() => 'https://api.devnet.solana.com'),
};