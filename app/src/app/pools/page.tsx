'use client';

import React, { useState } from 'react';
import { PublicKey } from '@solana/web3.js';
import ProfessionalLayout from '../../components/ui/ProfessionalLayout';
import { PoolDashboard } from '../../components/pools/PoolDashboard';

export default function PoolsPage() {
    const [selectedTokenMint, setSelectedTokenMint] = useState<PublicKey | undefined>();

    const handleTokenChange = (tokenMint: PublicKey | undefined) => {
        setSelectedTokenMint(tokenMint);
    };

    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gradient-primary mb-4">Liquidity Pools</h1>
                    <p className="text-neutral-400 text-lg">
                        Manage liquidity pools and earn rewards from house edge
                    </p>
                </div>
                <PoolDashboard
                    selectedTokenMint={selectedTokenMint}
                    onTokenChange={handleTokenChange}
                />
            </div>
        </ProfessionalLayout>
    );
}