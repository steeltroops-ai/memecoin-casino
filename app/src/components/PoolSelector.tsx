'use client';

import React, { FC, useState, useEffect } from 'react';
import { PublicKey } from '@solana/web3.js';
import { useCasinoProgram } from '../hooks/useCasinoProgram';
import { Pool } from '../types/memecoin_casino';
import { LoadingSpinner } from './LoadingSpinner';

interface PoolSelectorProps {
  onPoolSelected: (pool: Pool, poolAddress: PublicKey) => void;
  selectedPool?: { pool: Pool; address: PublicKey } | null;
}

// Mock SOL token mint for demo
const SOL_MINT = new PublicKey('So11111111111111111111111111111111111111112');

export const PoolSelector: FC<PoolSelectorProps> = ({
  onPoolSelected,
  selectedPool
}) => {
  const { getPoolsByToken, isReady } = useCasinoProgram();
  const [pools, setPools] = useState<{ address: PublicKey; account: Pool }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isReady) {
      loadPools();
    }
  }, [isReady]);

  const loadPools = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // For demo, we'll create a mock pool if none exist
      const solPools = await getPoolsByToken(SOL_MINT);
      
      if (solPools.length === 0) {
        // Create a mock pool for demo purposes
        const mockPool: Pool = {
          authority: 'Demo1111111111111111111111111111111111111111',
          tokenMint: SOL_MINT.toString(),
          tokenVault: 'Vault111111111111111111111111111111111111111',
          totalLiquidity: 1000000000000, // 1000 SOL in lamports
          activeBets: 0,
          houseEdge: 200, // 2%
          totalVolume: 0,
          totalProfit: 0,
          betCount: 0,
          createdAt: Date.now(),
          bump: 255
        };
        
        setPools([{ 
          address: new PublicKey('Pool1111111111111111111111111111111111111111'), 
          account: mockPool 
        }]);
      } else {
        setPools(solPools);
      }
    } catch (err: any) {
      console.error('Failed to load pools:', err);
      setError('Failed to load pools');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center gap-3 py-4">
          <LoadingSpinner />
          <span className="text-gray-400">Loading pools...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="text-center py-4">
          <div className="text-red-400 mb-2">{error}</div>
          <button 
            onClick={loadPools}
            className="neon-button text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (pools.length === 0) {
    return (
      <div className="card">
        <div className="text-center py-4">
          <div className="text-gray-400 mb-2">No pools available</div>
          <div className="text-sm text-gray-500">
            Create a pool to start playing
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 text-neon-purple">
        Select Pool
      </h3>
      
      <div className="space-y-3">
        {pools.map((poolData, index) => (
          <button
            key={poolData.address.toString()}
            onClick={() => onPoolSelected(poolData.account, poolData.address)}
            className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
              selectedPool?.address.equals(poolData.address)
                ? 'border-neon-green bg-neon-green/10'
                : 'border-gray-600 hover:border-neon-green/50'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <div className="font-semibold text-white">
                SOL Pool #{index + 1}
              </div>
              <div className="text-sm text-neon-green">
                {poolData.account.houseEdge / 100}% edge
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-400">
              <div>
                <div>Liquidity</div>
                <div className="text-white font-mono">
                  {(poolData.account.totalLiquidity / 1e9).toFixed(2)} SOL
                </div>
              </div>
              <div>
                <div>Volume</div>
                <div className="text-white font-mono">
                  {(poolData.account.totalVolume / 1e9).toFixed(2)} SOL
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="mt-4 text-xs text-gray-500 text-center">
        Select a pool to start playing games
      </div>
    </div>
  );
};