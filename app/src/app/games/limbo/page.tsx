'use client';

import React, { useState } from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';

const LimboGame = () => {
    const [betAmount, setBetAmount] = useState(100);
    const [balance, setBalance] = useState(10000);
    const [targetMultiplier, setTargetMultiplier] = useState(2.0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [result, setResult] = useState<number | null>(null);
    const [won, setWon] = useState(false);

    const playGame = () => {
        if (betAmount > balance || isPlaying) return;

        setIsPlaying(true);
        setResult(null);

        setTimeout(() => {
            // Generate random result between 1.00 and 1,000,000
            const randomResult = 1 + Math.random() * 999999;
            setResult(randomResult);

            const gameWon = randomResult >= targetMultiplier;
            setWon(gameWon);

            if (gameWon) {
                setBalance(prev => prev + (betAmount * targetMultiplier) - betAmount);
            } else {
                setBalance(prev => prev - betAmount);
            }

            setIsPlaying(false);
        }, 2000);
    };

    const winChance = (1 / targetMultiplier) * 100;

    return (
        <div className="glass-elevated rounded-2xl p-8">
            <div className="grid lg:grid-cols-2 gap-8">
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
                                disabled={isPlaying}
                            />
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                                COINS
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">
                            Target Multiplier: {targetMultiplier.toFixed(2)}x
                        </label>
                        <div className="relative mb-4">
                            <input
                                type="range"
                                min="1.01"
                                max="1000000"
                                step="0.01"
                                value={targetMultiplier}
                                onChange={(e) => setTargetMultiplier(parseFloat(e.target.value))}
                                className="range-slider w-full"
                                disabled={isPlaying}
                            />
                        </div>
                        <div className="flex justify-between text-sm text-neutral-500">
                            <span>1.01x (99%)</span>
                            <span className="font-semibold text-blue-400">{winChance.toFixed(4)}%</span>
                            <span>1,000,000x (0.0001%)</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Quick Select</label>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { value: 1.5, label: '1.5x' },
                                { value: 2.0, label: '2.0x' },
                                { value: 10.0, label: '10x' },
                                { value: 100.0, label: '100x' }
                            ].map((preset) => (
                                <button
                                    key={preset.value}
                                    onClick={() => setTargetMultiplier(preset.value)}
                                    disabled={isPlaying}
                                    className={`py-3 px-4 text-sm font-medium rounded-xl border transition-all ${targetMultiplier === preset.value
                                        ? 'bg-blue-500/10 border-blue-500 text-blue-400'
                                        : 'bg-neutral-800/50 border-neutral-700 text-neutral-400 hover:border-blue-500/50'
                                        }`}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={playGame}
                        disabled={betAmount > balance || isPlaying}
                        className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50"
                    >
                        {isPlaying ? 'Playing...' : `Play for ${betAmount.toLocaleString()} coins`}
                    </button>
                </div>

                {/* Game Info */}
                <div className="space-y-6">
                    {/* Result Display */}
                    <div className="card-surface text-center">
                        <div className="text-sm text-neutral-400 mb-2">Result</div>
                        <div className="text-4xl font-bold text-white mb-2">
                            {isPlaying ? (
                                <div className="animate-pulse">...</div>
                            ) : result ? (
                                <span className={won ? 'text-green-400' : 'text-red-400'}>
                                    {result.toFixed(2)}x
                                </span>
                            ) : (
                                <span className="text-neutral-500">-</span>
                            )}
                        </div>
                        <div className="text-sm text-neutral-500">
                            Target: {targetMultiplier.toFixed(2)}x
                        </div>
                    </div>

                    {/* Balance */}
                    <div className="card-surface">
                        <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
                        <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
                        <div className="text-sm text-neutral-500">COINS</div>
                    </div>

                    {/* Potential Win */}
                    <div className="card-surface status-success rounded-xl">
                        <div className="text-sm mb-2 font-medium">Potential Win</div>
                        <div className="text-3xl font-bold">{(betAmount * targetMultiplier).toLocaleString()}</div>
                        <div className="text-sm opacity-70">COINS ({targetMultiplier.toFixed(2)}x)</div>
                    </div>

                    {/* Game Stats */}
                    <div className="card-surface">
                        <div className="text-lg font-semibold text-neutral-200 mb-4">Statistics</div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-neutral-400">House Edge</span>
                                <span className="text-white font-semibold">1.0%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Win Chance</span>
                                <span className="text-white font-semibold">{winChance.toFixed(4)}%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Max Multiplier</span>
                                <span className="text-yellow-400 font-semibold">1,000,000x</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Result */}
            {result && (
                <div className={`mt-8 p-6 rounded-xl text-center ${won ? 'status-success' : 'status-error'}`}>
                    <div className="text-xl font-bold">
                        {won
                            ? `You won ${(betAmount * targetMultiplier).toLocaleString()} coins!`
                            : `You lost ${betAmount.toLocaleString()} coins`
                        }
                    </div>
                    <div className="text-sm mt-2 opacity-75">
                        Result: {result.toFixed(2)}x • Target: {targetMultiplier.toFixed(2)}x
                    </div>
                </div>
            )}
        </div>
    );
};

export default function LimboPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">🚀</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Limbo</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="text-neutral-400">Up to 1,000,000x multiplier</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-neutral-400 text-lg">
                        Set your target multiplier and see if the result goes over or under! The higher the target, the lower the chance but bigger the reward.
                    </p>
                </div>
                <LimboGame />
            </div>
        </ProfessionalLayout>
    );
}