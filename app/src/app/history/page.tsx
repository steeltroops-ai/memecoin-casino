'use client';

import React from 'react';
import ProfessionalLayout from '../../components/ui/ProfessionalLayout';
import { BetHistory } from '../../components/history';

export default function HistoryPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gradient-primary mb-4">Bet History</h1>
                    <p className="text-neutral-400 text-lg">
                        View your complete betting history and track your performance
                    </p>
                </div>
                <BetHistory />
            </div>
        </ProfessionalLayout>
    );
}