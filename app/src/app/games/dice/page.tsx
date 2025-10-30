'use client';

import React, { useState } from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';

const DiceGame = () => {
    const [isRolling, setIsRolling] = useState(false);
    const [result, setResult] = useState<number | null>(null);
    const [balance, setBalance] = useState(10000);
    const [betAmount, setBetAmount] = useState(100);
    const [prediction, setPrediction] = useState(50);

    const playGame = () => {
        if (betAmount > balance) return;

        setIsRolling(true);
        setResult(null);

        setTimeout(() => {
            const roll = Math.floor(Math.random() * 100) + 1;
            setResult(roll);
            setIsRolling(false);

            if (roll < prediction) {
                const multiplier = 99 / prediction;
                setBalance(prev => prev + betAmount * multiplier);
            } else {
                setBalance(prev => prev - betAmount);
            }
        }, 2000);
    };

    const multiplier = 99 / prediction;

    return (
        <div className="glass-elevated rounded-2xl p-8 animate-fade-in-up">
            <div className="mb-8">
                <div className="flex items-center space-x-4 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <div className="w-6 h-6 bg-white rounded-md"></div>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gradient-primary">Dice Roll</h2>
                        <p className="text-neutral-400 text-sm">Roll under {prediction} • {multiplier.toFixed(2)}x Multiplier</p>
                    </div>
                </div>
            </div>

            <div className="flex justify-center mb-8">
                <div className={`w-32 h-32 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-4xl font-bold text-white transition-all duration-500 shadow-lg ${isRolling ? 'animate-bounce' : 'hover:scale-105'}`}>
                    {isRolling ? '...' : result || '?'}
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">
                            Roll Under: {prediction} (Win Chance: {prediction}%)
                        </label>
                        <div className="relative mb-4">
                            <input
                                type="range"
                                min="2"
                                max="98"
                                value={prediction}
                                onChange={(e) => setPrediction(parseInt(e.target.value))}
                                className="range-slider w-full"
                            />
                        </div>
                        <div className="flex justify-between text-sm text-neutral-500">
                            <span>2 (49.5x)</span>
                            <span className="font-semibold text-purple-400">{multiplier.toFixed(2)}x</span>
                            <span>98 (1.01x)</span>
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
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Quick Select</label>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { value: 2, label: '2 (49.5x)' },
                                { value: 25, label: '25 (3.96x)' },
                                { value: 50, label: '50 (1.98x)' },
                                { value: 75, label: '75 (1.32x)' }
                            ].map((preset) => (
                                <button
                                    key={preset.value}
                                    onClick={() => setPrediction(preset.value)}
                                    className={`py-3 px-4 text-sm font-medium rounded-xl border transition-all ${prediction === preset.value
                                        ? 'bg-purple-500/10 border-purple-500 text-purple-400'
                                        : 'bg-neutral-800/50 border-neutral-700 text-neutral-400 hover:border-purple-500/50'
                                        }`}
                                >
                                    {preset.label}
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
                        <div className="text-3xl font-bold">{(betAmount * multiplier).toLocaleString()}</div>
                        <div className="text-sm opacity-70">COINS ({multiplier.toFixed(2)}x)</div>
                    </div>

                    <div className="card-surface">
                        <div className="text-lg font-semibold text-neutral-200 mb-4">Statistics</div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-neutral-400">House Edge</span>
                                <span className="text-white font-semibold">1.0%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">RTP</span>
                                <span className="text-green-400 font-semibold">99.0%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Win Chance</span>
                                <span className="text-white font-semibold">{prediction}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <button
                    onClick={playGame}
                    disabled={isRolling || betAmount > balance}
                    className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isRolling ? 'Rolling Dice...' : `Roll for ${betAmount.toLocaleString()} coins`}
                </button>
            </div>

            {result && (
                <div className={`mt-6 p-6 rounded-xl text-center ${result < prediction ? 'status-success' : 'status-error'}`}>
                    <div className="text-xl font-bold">
                        {result < prediction
                            ? `You won ${(betAmount * multiplier).toLocaleString()} coins!`
                            : `You lost ${betAmount.toLocaleString()} coins`
                        }
                    </div>
                    <div className="text-sm mt-2 opacity-75">
                        Roll: {result} • Target: Under {prediction}
                    </div>
                </div>
            )}
        </div>
    );
};

export default function DicePage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">🎲</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Dice Roll</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="text-neutral-400">Up to 99x multiplier • 99% RTP</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-neutral-400 text-lg">
                        Roll under your chosen number for up to 99x multiplier and 99% RTP. The lower the number, the higher the risk and reward!
                    </p>
                </div>
                <DiceGame />
            </div>
        </ProfessionalLayout>
    );
}