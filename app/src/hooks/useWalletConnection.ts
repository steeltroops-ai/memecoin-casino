import { useMemo } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Connection, PublicKey } from '@solana/web3.js';

interface WalletConnectionState {
  connection: Connection;
  publicKey: PublicKey | null;
  connected: boolean;
  connecting: boolean;
  disconnecting: boolean;
  wallet: any;
  signTransaction: any;
  signAllTransactions: any;
  sendTransaction: any;
}

/**
 * Custom hook that combines connection and wallet state
 * Provides a clean interface for components to interact with Solana
 */
export const useWalletConnection = (): WalletConnectionState => {
  const { connection } = useConnection();
  const {
    publicKey,
    connected,
    connecting,
    disconnecting,
    wallet,
    signTransaction,
    signAllTransactions,
    sendTransaction,
  } = useWallet();

  return useMemo(
    () => ({
      connection,
      publicKey,
      connected,
      connecting,
      disconnecting,
      wallet,
      signTransaction,
      signAllTransactions,
      sendTransaction,
    }),
    [
      connection,
      publicKey,
      connected,
      connecting,
      disconnecting,
      wallet,
      signTransaction,
      signAllTransactions,
      sendTransaction,
    ]
  );
};