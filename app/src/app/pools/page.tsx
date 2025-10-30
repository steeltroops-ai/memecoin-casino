'use client';

import React, { useState } from 'react';
import { PublicKey } from '@solana/web3.js';
import { Header } from '../../components/Header';
import { PoolDashboard } from '../../components/pools/PoolDashboard';

export default function PoolsPage() {
    const [selectedTokenMint, setSelectedTokenMint] = useState<PublicKey | undefined>();

    const handleTokenChange = (tokenMint: PublicKey | undefined) => {
        setSelectedTokenMint(tokenMint);
    };

    return (
        <div className="min-h-screen">
            <Header />

            <main className="container mx-auto px-4 py-8">
                <PoolDashboard
                    selectedTokenMint={selectedTokenMint}
                    onTokenChange={handleTokenChange}
                />
            </main>
        </div>
    );
}