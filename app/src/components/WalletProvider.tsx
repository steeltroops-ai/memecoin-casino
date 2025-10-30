'use client';

import React, { FC, ReactNode, useMemo, useCallback } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork, WalletError } from '@solana/wallet-adapter-base';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  TorusWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';

// Import wallet adapter CSS
require('@solana/wallet-adapter-react-ui/styles.css');

interface Props {
  children: ReactNode;
}

// RPC endpoints with fallbacks for better reliability
const RPC_ENDPOINTS: Record<WalletAdapterNetwork, string[]> = {
  [WalletAdapterNetwork.Devnet]: [
    clusterApiUrl(WalletAdapterNetwork.Devnet),
    'https://api.devnet.solana.com',
  ],
  [WalletAdapterNetwork.Mainnet]: [
    'https://api.mainnet-beta.solana.com',
    'https://solana-api.projectserum.com',
  ],
  [WalletAdapterNetwork.Testnet]: [
    clusterApiUrl(WalletAdapterNetwork.Testnet),
  ],
};

export const AppWalletProvider: FC<Props> = ({ children }) => {
  // Use devnet for development, can be configured via env var
  const network = (process.env.NEXT_PUBLIC_SOLANA_NETWORK as WalletAdapterNetwork) || WalletAdapterNetwork.Devnet;
  
  // Primary endpoint with fallback support
  const endpoint = useMemo(() => {
    const endpoints = RPC_ENDPOINTS[network];
    return endpoints[0]; // Use primary endpoint, implement fallback logic in connection hook
  }, [network]);
  
  // Configure supported wallets with error handling
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
      new TorusWalletAdapter(), // Additional wallet for better UX
    ],
    []
  );

  // Handle wallet errors gracefully
  const onError = useCallback((error: WalletError) => {
    console.error('Wallet error:', error);
    // Could integrate with error reporting service here
    // toast.error(`Wallet error: ${error.message}`);
  }, []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider 
        wallets={wallets} 
        onError={onError}
        autoConnect={true}
      >
        <WalletModalProvider>
          {children}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};