import { useCallback, useMemo } from 'react';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { 
  Transaction, 
  VersionedTransaction, 
  PublicKey, 
  TransactionSignature,
  SendOptions,
  Connection
} from '@solana/web3.js';
import { useWalletConnection } from './useWalletConnection';
import { retryWithBackoff, parseAnchorError, logError } from '../utils/errors';

export interface WalletState {
  // Wallet connection state
  publicKey: PublicKey | null;
  connected: boolean;
  connecting: boolean;
  disconnecting: boolean;
  
  // Wallet actions
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  
  // Transaction methods
  signTransaction: (transaction: Transaction | VersionedTransaction) => Promise<Transaction | VersionedTransaction>;
  signAllTransactions: (transactions: (Transaction | VersionedTransaction)[]) => Promise<(Transaction | VersionedTransaction)[]>;
  sendTransaction: (transaction: Transaction | VersionedTransaction, options?: SendOptions) => Promise<TransactionSignature>;
  
  // Enhanced transaction methods with error handling
  signAndSendTransaction: (transaction: Transaction | VersionedTransaction, options?: SendOptions) => Promise<TransactionSignature>;
  signAndSendTransactionWithRetry: (transaction: Transaction | VersionedTransaction, options?: SendOptions) => Promise<TransactionSignature>;
  
  // Utility methods
  isReady: boolean;
  walletName: string | null;
}

/**
 * Enhanced wallet hook with transaction signing and error handling
 * Provides a comprehensive interface for wallet interactions
 */
export const useWallet = (): WalletState => {
  const { connection } = useWalletConnection();
  const {
    publicKey,
    connected,
    connecting,
    disconnecting,
    connect: walletConnect,
    disconnect: walletDisconnect,
    signTransaction: walletSignTransaction,
    signAllTransactions: walletSignAllTransactions,
    sendTransaction: walletSendTransaction,
    wallet,
  } = useSolanaWallet();

  // Enhanced connect with error handling
  const connect = useCallback(async () => {
    try {
      await walletConnect();
    } catch (error) {
      logError(error, 'Wallet Connect');
      throw parseAnchorError(error);
    }
  }, [walletConnect]);

  // Enhanced disconnect with error handling
  const disconnect = useCallback(async () => {
    try {
      await walletDisconnect();
    } catch (error) {
      logError(error, 'Wallet Disconnect');
      throw parseAnchorError(error);
    }
  }, [walletDisconnect]);

  // Enhanced sign transaction with error handling
  const signTransaction = useCallback(async (
    transaction: Transaction | VersionedTransaction
  ): Promise<Transaction | VersionedTransaction> => {
    if (!walletSignTransaction) {
      throw new Error('Wallet does not support transaction signing');
    }

    try {
      return await walletSignTransaction(transaction);
    } catch (error) {
      logError(error, 'Sign Transaction');
      throw parseAnchorError(error);
    }
  }, [walletSignTransaction]);

  // Enhanced sign all transactions with error handling
  const signAllTransactions = useCallback(async (
    transactions: (Transaction | VersionedTransaction)[]
  ): Promise<(Transaction | VersionedTransaction)[]> => {
    if (!walletSignAllTransactions) {
      throw new Error('Wallet does not support batch transaction signing');
    }

    try {
      return await walletSignAllTransactions(transactions);
    } catch (error) {
      logError(error, 'Sign All Transactions');
      throw parseAnchorError(error);
    }
  }, [walletSignAllTransactions]);

  // Enhanced send transaction with error handling
  const sendTransaction = useCallback(async (
    transaction: Transaction | VersionedTransaction,
    options?: SendOptions
  ): Promise<TransactionSignature> => {
    if (!walletSendTransaction) {
      throw new Error('Wallet does not support transaction sending');
    }

    try {
      return await walletSendTransaction(transaction, connection, options);
    } catch (error) {
      logError(error, 'Send Transaction');
      throw parseAnchorError(error);
    }
  }, [walletSendTransaction, connection]);

  // Sign and send transaction in one call
  const signAndSendTransaction = useCallback(async (
    transaction: Transaction | VersionedTransaction,
    options?: SendOptions
  ): Promise<TransactionSignature> => {
    try {
      const signedTransaction = await signTransaction(transaction);
      return await sendTransaction(signedTransaction, options);
    } catch (error) {
      logError(error, 'Sign and Send Transaction');
      throw parseAnchorError(error);
    }
  }, [signTransaction, sendTransaction]);

  // Sign and send transaction with retry logic
  const signAndSendTransactionWithRetry = useCallback(async (
    transaction: Transaction | VersionedTransaction,
    options?: SendOptions
  ): Promise<TransactionSignature> => {
    return retryWithBackoff(
      () => signAndSendTransaction(transaction, options),
      3, // Max 3 retries
      1000 // 1 second base delay
    );
  }, [signAndSendTransaction]);

  // Computed properties
  const isReady = useMemo(() => {
    return connected && 
           publicKey !== null && 
           walletSignTransaction !== undefined &&
           walletSendTransaction !== undefined;
  }, [connected, publicKey, walletSignTransaction, walletSendTransaction]);

  const walletName = useMemo(() => {
    return wallet?.adapter?.name || null;
  }, [wallet]);

  return {
    // Connection state
    publicKey,
    connected,
    connecting,
    disconnecting,
    
    // Actions
    connect,
    disconnect,
    
    // Transaction methods
    signTransaction,
    signAllTransactions,
    sendTransaction,
    signAndSendTransaction,
    signAndSendTransactionWithRetry,
    
    // Utility
    isReady,
    walletName,
  };
};