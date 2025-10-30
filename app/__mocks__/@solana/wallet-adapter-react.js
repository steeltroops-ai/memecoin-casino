// Mock for @solana/wallet-adapter-react

export const useWallet = () => ({
    connected: false,
    publicKey: null,
    wallet: null,
    connect: jest.fn(),
    disconnect: jest.fn(),
    connecting: false,
    disconnecting: false,
    select: jest.fn(),
    signTransaction: jest.fn(),
    signAllTransactions: jest.fn(),
    signMessage: jest.fn(),
});

export const WalletProvider = ({ children }) => children;

export const ConnectionProvider = ({ children }) => children;