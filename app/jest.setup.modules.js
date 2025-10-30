// Global module mocks for Jest
import '@testing-library/jest-dom';

// Mock Solana wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: jest.fn(() => ({
        publicKey: null,
        connected: false,
        connecting: false,
        disconnecting: false,
        wallet: null,
        wallets: [],
        select: jest.fn(),
        connect: jest.fn(),
        disconnect: jest.fn(),
        sendTransaction: jest.fn(),
        signTransaction: jest.fn(),
        signAllTransactions: jest.fn(),
        signMessage: jest.fn(),
    })),
    useConnection: jest.fn(() => ({
        connection: {
            getAccountInfo: jest.fn(),
            getBalance: jest.fn(),
            getLatestBlockhash: jest.fn(),
            sendTransaction: jest.fn(),
            confirmTransaction: jest.fn(),
        }
    })),
    useAnchorWallet: jest.fn(() => null),
    WalletProvider: ({ children }) => children,
    ConnectionProvider: ({ children }) => children,
}));

// Mock Solana wallet adapter UI
jest.mock('@solana/wallet-adapter-react-ui', () => ({
    WalletMultiButton: ({ children, ...props }) => (
        React.createElement('button', props, children || 'Connect Wallet')
    ),
    WalletDisconnectButton: ({ children, ...props }) => (
        React.createElement('button', props, children || 'Disconnect')
    ),
    WalletModalProvider: ({ children }) => children,
    WalletIcon: ({ wallet, ...props }) => (
        React.createElement('div', props, wallet?.adapter?.name || 'Wallet')
    ),
}));

// Mock Solana web3.js
jest.mock('@solana/web3.js', () => {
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

    return {
        PublicKey: MockPublicKey,
        Connection: MockConnection,
        Keypair: class MockKeypair {
            constructor() {
                this.publicKey = new MockPublicKey();
                this.secretKey = new Uint8Array(64);
            }

            static generate() {
                return new MockKeypair();
            }
        },
        Transaction: class MockTransaction {
            constructor() {
                this.instructions = [];
                this.signatures = [];
            }

            add() {
                return this;
            }
        },
        SystemProgram: {
            createAccount: jest.fn(() => ({})),
            transfer: jest.fn(() => ({})),
        },
        LAMPORTS_PER_SOL: 1000000000,
        clusterApiUrl: jest.fn(() => 'https://api.devnet.solana.com'),
    };
});

// Polyfill for TextEncoder/TextDecoder
if (typeof global.TextEncoder === 'undefined') {
    const { TextEncoder, TextDecoder } = require('util');
    global.TextEncoder = TextEncoder;
    global.TextDecoder = TextDecoder;
}