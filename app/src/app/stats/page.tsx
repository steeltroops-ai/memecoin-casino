'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import ProfessionalLayout from '../../components/ui/ProfessionalLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';

// Dynamically import UserStats to avoid SSR issues
const UserStats = dynamic(() => import('../../components/UserStats').then(mod => ({ default: mod.UserStats })), {
    ssr: false,
    loading: () => (
        <div className="flex justify-center items-center py-12">
            <LoadingSpinner />
            <span className="ml-2 text-gray-400">Loading statistics...</span>
        </div>
    )
});

export default function StatsPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gradient-primary mb-4">Statistics</h1>
                    <p className="text-neutral-400 text-lg">
                        Track your gaming performance and analyze your betting patterns
                    </p>
                </div>
                <UserStats />
            </div>
        </ProfessionalLayout>
    );
}