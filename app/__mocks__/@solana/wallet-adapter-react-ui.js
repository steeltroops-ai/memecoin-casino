// Mock for @solana/wallet-adapter-react-ui

import React from 'react';

export const WalletMultiButton = ({ children, ...props }) =>
    React.createElement('button', { ...props, 'data-testid': 'wallet-button' }, children || 'Connect Wallet');

export const WalletDisconnectButton = ({ children, ...props }) =>
    React.createElement('button', { ...props, 'data-testid': 'disconnect-button' }, children || 'Disconnect');

export const WalletModalProvider = ({ children }) => children;