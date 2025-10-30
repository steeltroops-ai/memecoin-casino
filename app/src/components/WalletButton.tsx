'use client';

import React, { FC } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { LoadingSpinner } from './LoadingSpinner';

export const WalletButton: FC = () => {
  const { publicKey, connecting, connected } = useWallet();

  const formatPublicKey = (key: string) => {
    return `${key.slice(0, 4)}...${key.slice(-4)}`;
  };

  if (connected && publicKey) {
    return (
      <div className="flex items-center gap-4">
        <div className="card px-4 py-2">
          <span className="text-neon-green font-mono text-sm">
            {formatPublicKey(publicKey.toString())}
          </span>
        </div>
        <WalletMultiButton className="purple-button" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <WalletMultiButton 
        className={`neon-button flex items-center gap-2 ${connecting ? 'opacity-50 cursor-not-allowed' : ''}`}
      />
    </div>
  );
};