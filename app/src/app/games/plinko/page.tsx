'use client';

import React, { useState } from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';

const PlinkoGame = () => {
    const [betAmount, setBetAmount] = useState(100);
    const [balance, setBalance] = useState(10000);
    const [risk, setRisk] = useState<'low' | 'medium' | 'high'>('medium');
    const [rows, setRows] = useState(16);
    const [isDropping, setIsDropping] = useState(false);
    const [lastResult, setLastResult] = useState<{ multiplier: number; position: number } | null>(null);

    const getMultipliers = () => {
        const multipliers = {
            low: {
                8: [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6],
                12: [8.1, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 8.1],
                16: [16, 9, 2, 1.4, 1.4, 1.2, 1.1, 1, 0.5, 1, 1.1, 1.2, 1.4, 1.4, 2, 9, 16]
            },
            medium: {
                8: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13],
                12: [24, 8.1, 2, 1.4, 0.6, 0.4, 0.2, 0.4, 0.6, 1.4, 2, 8.1, 24],
                16: [110, 41, 10, 5, 3, 1.5, 1, 0.5, 0.3, 0.5, 1, 1.5, 3, 5, 10, 41, 110]
            },
            high: {
                8: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29],
                12: [43, 13, 3, 0.7, 0.2, 0.1, 0.1, 0.1, 0.2, 0.7, 3, 13, 43],
                16: [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.1, 0.2, 0.2, 2, 4, 9, 26, 130, 1000]
            }
        };
        return multipliers[risk][rows as keyof typeof multipliers[typeof risk]];
    };

    const dropBall = () => {
        if (betAmount > balance || isDropping) return;

        setIsDropping(true);
        setLastResult(null);

        // Simulate ball drop
        setTimeout(() => {
            const multipliers = getMultipliers();
            const position = Math.floor(Math.random() * multipliers.length);
            const multiplier = multipliers[position];

            setLastResult({ multiplier, position });
            setBalance(prev => prev + (betAmount * multiplier) - betAmount);
            setIsDropping(false);
        }, 2000);
    };

    const multipliers = getMultipliers();

    return (
        <div className="glass-elevated rounded-2xl p-8">
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Game Controls */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Bet Amount</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={betAmount}
                                onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 1))}
                                className="input-modern w-full pr-20"
                                min="1"
                                max={balance}
                                disabled={isDropping}
                            />
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                                COINS
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Risk Level</label>
                        <select
                            value={risk}
                            onChange={(e) => setRisk(e.target.value as 'low' | 'medium' | 'high')}
                            className="input-modern w-full"
                            disabled={isDropping}
                        >
                            <option value="low">Low Risk</option>
                            <option value="medium">Medium Risk</option>
                            <option value="high">High Risk</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Rows</label>
                        <select
                            value={rows}
                            onChange={(e) => setRows(parseInt(e.target.value))}
                            className="input-modern w-full"
                            disabled={isDropping}
                        >
                            <option value={8}>8 Rows</option>
                            <option value={12}>12 Rows</option>
                            <option value={16}>16 Rows</option>
                        </select>
                    </div>

                    <button
                        onClick={dropBall}
                        disabled={betAmount > balance || isDropping}
                        className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50"
                    >
                        {isDropping ? 'Dropping Ball...' : `Drop Ball (${betAmount.toLocaleString()} coins)`}
                    </button>

                    <div className="card-surface">
                        <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
                        <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
                        <div className="text-sm text-neutral-500">COINS</div>
                    </div>

                    {lastResult && (
                        <div className={`card-surface ${lastResult.multiplier >= 1 ? 'status-success' : 'status-error'} rounded-xl`}>
                            <div className="text-sm mb-2 font-medium">Last Result</div>
                            <div className="text-2xl font-bold">{lastResult.multiplier}x</div>
                            <div className="text-sm opacity-70">
                                {lastResult.multiplier >= 1
                                    ? `Won ${(betAmount * lastResult.multiplier).toLocaleString()} coins`
                                    : `Lost ${betAmount.toLocaleString()} coins`
                                }
                            </div>
                        </div>
                    )}
                </div>

                {/* Game Visualization */}
                <div className="lg:col-span-2">
                    <div className="text-center mb-6">
                        <h3 className="text-xl font-bold text-white mb-4">Plinko Board</h3>
                        <div className="relative bg-neutral-800/50 rounded-2xl p-6 min-h-96 flex items-center justify-center">
                            {isDropping ? (
                                <div className="text-center">
                                    <div className="w-8 h-8 bg-yellow-400 rounded-full animate-bounce mx-auto mb-4"></div>
                                    <div className="text-neutral-400">Ball is dropping...</div>
                                </div>
                            ) : (
                                <div className="text-center text-neutral-500">
                                    <div className="text-6xl mb-4">🏀</div>
                                    <div>Click "Drop Ball" to start</div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Multiplier Display */}
                    <div className="grid grid-cols-9 gap-1 mb-4" style={{ gridTemplateColumns: `repeat(${multipliers.length}, 1fr)` }}>
                        {multipliers.map((mult, index) => (
                            <div
                                key={index}
                                className={`text-center p-2 rounded-lg text-sm font-bold ${lastResult?.position === index
                                        ? mult >= 1
                                            ? 'bg-green-500 text-white'
                                            : 'bg-red-500 text-white'
                                        : mult >= 10
                                            ? 'bg-yellow-500/20 text-yellow-400'
                                            : mult >= 2
                                                ? 'bg-green-500/20 text-green-400'
                                                : mult >= 1
                                                    ? 'bg-blue-500/20 text-blue-400'
                                                    : 'bg-red-500/20 text-red-400'
                                    }`}
                            >
                                {mult}x
                            </div>
                        ))}
                    </div>

                    <div className="text-center text-sm text-neutral-400">
                        Max multiplier: {Math.max(...multipliers)}x • Risk: {risk.charAt(0).toUpperCase() + risk.slice(1)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function PlinkoPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">🏀</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Plinko</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="text-neutral-400">Up to 1000x multiplier</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-neutral-400 text-lg">
                        Drop the ball and watch it bounce through the pegs! Choose your risk level and number of rows for different payout structures.
                    </p>
                </div>
                <PlinkoGame />
            </div>
        </ProfessionalLayout>
    );
}