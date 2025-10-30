'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Header } from '../../components/Header';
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
        <div className="min-h-screen">
            <Header />

            <main className="container mx-auto px-4 py-8">
                <UserStats />
            </main>
        </div>
    );
}