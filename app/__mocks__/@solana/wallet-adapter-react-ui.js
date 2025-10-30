// Mock for @solana/wallet-adapter-react-ui
const React = require('react');

const WalletMultiButton = ({ children, ...props }) => (
    React.createElement('button', props, children || 'Connect Wallet')
);

const WalletDisconnectButton = ({ children, ...props }) => (
    React.createElement('button', props, children || 'Disconnect')
);

const WalletModalProvider = ({ children }) => children;

const WalletIcon = ({ wallet, ...props }) => (
    React.createElement('div', props, wallet?.adapter?.name || 'Wallet')
);

module.exports = {
    WalletMultiButton,
    WalletDisconnectButton,
    WalletModalProvider,
    WalletIcon,
};