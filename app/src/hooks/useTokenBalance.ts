import { useState, useEffect, useCallback } from 'react';
import { PublicKey, Connection } from '@solana/web3.js';
import { getAssociatedTokenAddress, getAccount } from '@solana/spl-token';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { cacheManager } from '../utils/cache';

export interface TokenBalance {
  mint: PublicKey;
  balance: number;
  decimals: number;
  symbol: string;
}

/**
 * Hook for fetching and managing SPL token balances
 */
export const useTokenBalance = (tokenMint?: PublicKey) => {
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = useCallback(async (skipCache = false) => {
    if (!publicKey || !tokenMint || !connection) {
      setBalance(0);
      return;
    }

    // Check cache first (unless explicitly skipping)
    if (!skipCache) {
      const cachedBalance = cacheManager.getTokenBalance(publicKey, tokenMint);
      if (cachedBalance !== null) {
        setBalance(cachedBalance);
        return;
      }
    }

    try {
      setLoading(true);
      setError(null);

      let fetchedBalance: number;

      // For SOL (native token)
      if (tokenMint.equals(new PublicKey('So11111111111111111111111111111111111111112'))) {
        fetchedBalance = await connection.getBalance(publicKey);
      } else {
        // For SPL tokens
        const associatedTokenAddress = await getAssociatedTokenAddress(
          tokenMint,
          publicKey
        );

        const tokenAccount = await getAccount(connection, associatedTokenAddress);
        fetchedBalance = Number(tokenAccount.amount);
      }

      setBalance(fetchedBalance);
      // Cache the balance
      cacheManager.setTokenBalance(publicKey, tokenMint, fetchedBalance);

    } catch (err: any) {
      console.error('Failed to fetch token balance:', err);
      setError(err.message || 'Failed to fetch balance');
      setBalance(0);
    } finally {
      setLoading(false);
    }
  }, [publicKey, tokenMint, connection]);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  const refreshBalance = useCallback(() => {
    fetchBalance(true); // Skip cache when explicitly refreshing
  }, [fetchBalance]);

  return {
    balance,
    loading,
    error,
    refreshBalance,
  };
};