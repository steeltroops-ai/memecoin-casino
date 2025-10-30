// Mock for @solana/wallet-adapter-react
const mockUseWallet = jest.fn(() => ({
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
}));

const mockUseConnection = jest.fn(() => ({
    connection: {
        getAccountInfo: jest.fn(),
        getBalance: jest.fn(),
        getLatestBlockhash: jest.fn(),
        sendTransaction: jest.fn(),
        confirmTransaction: jest.fn(),
    }
}));

const mockUseAnchorWallet = jest.fn(() => null);

const MockWalletProvider = ({ children }) => children;
const MockConnectionProvider = ({ children }) => children;

module.exports = {
    useWallet: mockUseWallet,
    useConnection: mockUseConnection,
    useAnchorWallet: mockUseAnchorWallet,
    WalletProvider: MockWalletProvider,
    ConnectionProvider: MockConnectionProvider,
};