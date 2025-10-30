'use client';

import React from 'react';
import { Header } from '../../components/Header';
import { BetHistory } from '../../components/history';

export default function HistoryPage() {
    return (
        <div className="min-h-screen">
            <Header />

            <main className="container mx-auto px-4 py-8">
                <BetHistory />
            </main>
        </div>
    );
}