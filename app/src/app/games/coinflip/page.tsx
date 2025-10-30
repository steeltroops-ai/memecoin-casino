'use client';

import React, { useState } from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';

const CoinFlipGame = () => {
    const [isFlipping, setIsFlipping] = useState(false);
    const [result, setResult] = useState<'heads' | 'tails' | null>(null);
    const [balance, setBalance] = useState(10000);
    const [betAmount, setBetAmount] = useState(100);
    const [selectedSide, setSelectedSide] = useState<'heads' | 'tails'>('heads');

    const playGame = () => {
        if (betAmount > balance) return;

        setIsFlipping(true);
        setResult(null);

        setTimeout(() => {
            const outcome = Math.random() > 0.5 ? 'heads' : 'tails';
            setResult(outcome);
            setIsFlipping(false);

            if (outcome === selectedSide) {
                setBalance(prev => prev + betAmount * 1.96);
            } else {
                setBalance(prev => prev - betAmount);
            }
        }, 2000);
    };

    return (
        <div className="glass-elevated rounded-2xl p-8 animate-fade-in-up">
            <div className="mb-8">
                <div className="flex items-center space-x-4 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                        <div className="w-6 h-6 bg-white rounded-full"></div>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gradient-primary">Coin Flip</h2>
                        <p className="text-neutral-400 text-sm">1.96x Multiplier • 98% RTP</p>
                    </div>
                </div>
            </div>

            <div className="flex justify-center mb-8">
                <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center text-4xl font-bold text-white transition-all duration-500 shadow-lg ${isFlipping ? 'animate-spin' : 'hover:scale-105'}`}>
                    {isFlipping ? '...' : result === 'heads' ? 'H' : result === 'tails' ? 'T' : '?'}
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Choose Side</label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setSelectedSide('heads')}
                                className={`p-6 rounded-xl border-2 transition-all duration-200 ${selectedSide === 'heads'
                                    ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                                    : 'border-neutral-700 text-neutral-400 hover:border-blue-500/50 hover:text-blue-400'
                                    }`}
                            >
                                <div className="text-2xl mb-2 font-bold">H</div>
                                <div className="font-semibold">Heads</div>
                            </button>
                            <button
                                onClick={() => setSelectedSide('tails')}
                                className={`p-6 rounded-xl border-2 transition-all duration-200 ${selectedSide === 'tails'
                                    ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                                    : 'border-neutral-700 text-neutral-400 hover:border-blue-500/50 hover:text-blue-400'
                                    }`}
                            >
                                <div className="text-2xl mb-2 font-bold">T</div>
                                <div className="font-semibold">Tails</div>
                            </button>
                        </div>
                    </div>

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
                            />
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                                COINS
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Quick Bet</label>
                        <div className="grid grid-cols-4 gap-3">
                            {[100, 500, 1000, 5000].map((amount) => (
                                <button
                                    key={amount}
                                    onClick={() => setBetAmount(Math.min(amount, balance))}
                                    className="btn-ghost py-2 px-3 text-sm"
                                >
                                    {amount.toLocaleString()}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="card-surface">
                        <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
                        <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
                        <div className="text-sm text-neutral-500">COINS</div>
                    </div>

                    <div className="card-surface status-success rounded-xl">
                        <div className="text-sm mb-2 font-medium">Potential Win</div>
                        <div className="text-3xl font-bold">{(betAmount * 1.96).toLocaleString()}</div>
                        <div className="text-sm opacity-70">COINS (1.96x)</div>
                    </div>

                    <div className="card-surface">
                        <div className="text-lg font-semibold text-neutral-200 mb-4">Statistics</div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-neutral-400">House Edge</span>
                                <span className="text-white font-semibold">2.0%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">RTP</span>
                                <span className="text-green-400 font-semibold">98.0%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Win Chance</span>
                                <span className="text-white font-semibold">50.0%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <button
                    onClick={playGame}
                    disabled={isFlipping || betAmount > balance}
                    className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isFlipping ? 'Flipping Coin...' : `Flip for ${betAmount.toLocaleString()} coins`}
                </button>
            </div>

            {result && (
                <div className={`mt-6 p-6 rounded-xl text-center ${result === selectedSide ? 'status-success' : 'status-error'}`}>
                    <div className="text-xl font-bold">
                        {result === selectedSide
                            ? `You won ${(betAmount * 1.96).toLocaleString()} coins!`
                            : `You lost ${betAmount.toLocaleString()} coins`
                        }
                    </div>
                    <div className="text-sm mt-2 opacity-75">
                        Result: {result === 'heads' ? 'Heads' : 'Tails'}
                    </div>
                </div>
            )}
        </div>
    );
};

export default function CoinFlipPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">🪙</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Coin Flip</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="text-neutral-400">1.96x multiplier • 98% RTP</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-neutral-400 text-lg">
                        Classic heads or tails game with 1.96x multiplier and 98% RTP. Choose your side and flip the coin!
                    </p>
                </div>
                <CoinFlipGame />
            </div>
        </ProfessionalLayout>
    );
}