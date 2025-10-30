'use client';

import React, { FC, useState, useEffect } from 'react';
import { useWalletConnection } from '../hooks/useWalletConnection';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

export const WalletStatus: FC = () => {
  const { 
    connected, 
    connecting, 
    connection,
    publicKey 
  } = useWalletConnection();
  
  const [balance, setBalance] = useState<number | null>(null);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = async () => {
    if (!publicKey || !connection) return;
    
    setIsLoadingBalance(true);
    setError(null);
    
    try {
      const lamports = await connection.getBalance(publicKey);
      setBalance(lamports / LAMPORTS_PER_SOL);
    } catch (err) {
      setError('Failed to fetch balance');
      console.error('Balance fetch error:', err);
    } finally {
      setIsLoadingBalance(false);
    }
  };

  useEffect(() => {
    if (connected && publicKey) {
      fetchBalance();
    } else {
      setBalance(null);
      setError(null);
    }
  }, [connected, publicKey]);

  if (!connected) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 text-neon-purple">Wallet Status</h3>
        <div className="text-center py-8">
          <p className="text-gray-400 mb-4">Connect your wallet to get started</p>
          <div className="text-sm text-gray-500">
            Supported wallets: Phantom, Solflare
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 text-neon-green">Wallet Status</h3>
      
      <div className="space-y-4">
        <div>
          <label className="text-sm text-gray-400 block mb-1">Address:</label>
          <p className="font-mono text-sm break-all bg-dark-bg px-3 py-2 rounded border">
            {publicKey?.toString()}
          </p>
        </div>
        
        <div>
          <label className="text-sm text-gray-400 block mb-1">SOL Balance:</label>
          <div className="flex items-center justify-between">
            {isLoadingBalance ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin h-4 w-4 border-2 border-neon-green border-t-transparent rounded-full"></div>
                <span className="text-gray-400">Loading...</span>
              </div>
            ) : balance !== null ? (
              <span className="text-lg font-semibold text-neon-green">
                {balance.toFixed(4)} SOL
              </span>
            ) : (
              <span className="text-red-400">Failed to load</span>
            )}
            
            <button
              onClick={fetchBalance}
              className="text-xs text-neon-green hover:text-neon-green/80 underline"
              disabled={isLoadingBalance}
            >
              Refresh
            </button>
          </div>
        </div>
        
        {error && (
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3">
            <p className="text-red-400 text-sm">{error}</p>
            <button
              onClick={fetchBalance}
              className="mt-2 text-xs text-neon-green hover:text-neon-green/80 underline"
            >
              Retry
            </button>
          </div>
        )}
        
        <div className="pt-2 border-t border-dark-border">
          <p className="text-xs text-gray-500">
            Network: Devnet • Ready for testing
          </p>
        </div>
      </div>
    </div>
  );
};