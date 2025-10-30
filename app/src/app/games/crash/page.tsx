'use client';

import React, { useState, useEffect } from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';

const CrashGame = () => {
    const [multiplier, setMultiplier] = useState(1.00);
    const [isPlaying, setIsPlaying] = useState(false);
    const [crashed, setCrashed] = useState(false);
    const [betAmount, setBetAmount] = useState(100);
    const [balance, setBalance] = useState(10000);
    const [cashedOut, setCashedOut] = useState(false);

    const startGame = () => {
        if (betAmount > balance) return;

        setIsPlaying(true);
        setCrashed(false);
        setCashedOut(false);
        setMultiplier(1.00);

        const crashPoint = Math.random() * 10 + 1; // Random crash between 1x and 11x

        const interval = setInterval(() => {
            setMultiplier(prev => {
                const newMultiplier = prev + 0.01;
                if (newMultiplier >= crashPoint) {
                    clearInterval(interval);
                    setCrashed(true);
                    setIsPlaying(false);
                    if (!cashedOut) {
                        setBalance(prev => prev - betAmount);
                    }
                    return crashPoint;
                }
                return newMultiplier;
            });
        }, 50);
    };

    const cashOut = () => {
        if (isPlaying && !crashed && !cashedOut) {
            setCashedOut(true);
            setIsPlaying(false);
            setBalance(prev => prev + (betAmount * multiplier) - betAmount);
        }
    };

    return (
        <div className="glass-elevated rounded-2xl p-8">
            <div className="text-center mb-8">
                <div className="text-6xl font-bold mb-4">
                    <span className={`${crashed ? 'text-red-400' : cashedOut ? 'text-green-400' : 'text-blue-400'}`}>
                        {multiplier.toFixed(2)}x
                    </span>
                </div>
                {crashed && !cashedOut && (
                    <div className="text-red-400 text-xl font-bold animate-pulse">CRASHED!</div>
                )}
                {cashedOut && (
                    <div className="text-green-400 text-xl font-bold">CASHED OUT!</div>
                )}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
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
                                disabled={isPlaying}
                            />
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                                COINS
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {!isPlaying ? (
                            <button
                                onClick={startGame}
                                disabled={betAmount > balance}
                                className="btn-primary w-full py-4 text-lg font-semibold"
                            >
                                Start Game ({betAmount.toLocaleString()} coins)
                            </button>
                        ) : (
                            <button
                                onClick={cashOut}
                                disabled={crashed || cashedOut}
                                className="btn-secondary w-full py-4 text-lg font-semibold bg-green-600 hover:bg-green-500"
                            >
                                Cash Out ({(betAmount * multiplier).toLocaleString()} coins)
                            </button>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="card-surface">
                        <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
                        <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
                        <div className="text-sm text-neutral-500">COINS</div>
                    </div>

                    <div className="card-surface">
                        <div className="text-lg font-semibold text-neutral-200 mb-4">Game Info</div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-neutral-400">House Edge</span>
                                <span className="text-white font-semibold">1.0%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Max Multiplier</span>
                                <span className="text-white font-semibold">∞x</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Current Multiplier</span>
                                <span className="text-blue-400 font-semibold">{multiplier.toFixed(2)}x</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function CrashPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">📈</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Crash</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">HOT</span>
                                <span className="text-neutral-400">Infinite multiplier potential</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-neutral-400 text-lg">
                        Watch the multiplier rise and cash out before it crashes! The longer you wait, the higher the risk and reward.
                    </p>
                </div>
                <CrashGame />
            </div>
        </ProfessionalLayout>
    );
}