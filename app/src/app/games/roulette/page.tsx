'use client';

import React, { useState } from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';

const RouletteGame = () => {
    const [isSpinning, setIsSpinning] = useState(false);
    const [result, setResult] = useState<number | null>(null);
    const [balance, setBalance] = useState(10000);
    const [betAmount, setBetAmount] = useState(100);
    const [selectedBet, setSelectedBet] = useState<'red' | 'black' | 'green'>('red');

    const playGame = () => {
        if (betAmount > balance) return;

        setIsSpinning(true);
        setResult(null);

        setTimeout(() => {
            const spin = Math.floor(Math.random() * 37); // 0-36
            setResult(spin);
            setIsSpinning(false);

            let won = false;
            let multiplier = 0;

            if (spin === 0 && selectedBet === 'green') {
                won = true;
                multiplier = 36;
            } else if (spin > 0) {
                const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(spin);
                if ((isRed && selectedBet === 'red') || (!isRed && selectedBet === 'black')) {
                    won = true;
                    multiplier = 2;
                }
            }

            if (won) {
                setBalance(prev => prev + betAmount * multiplier);
            } else {
                setBalance(prev => prev - betAmount);
            }
        }, 3000);
    };

    const getNumberColor = (num: number) => {
        if (num === 0) return 'text-green-400';
        const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num);
        return isRed ? 'text-red-400' : 'text-neutral-300';
    };

    return (
        <div className="glass-elevated rounded-2xl p-8 animate-fade-in-up">
            <div className="mb-8">
                <div className="flex items-center space-x-4 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                        <div className="w-6 h-6 bg-white rounded-full"></div>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gradient-primary">Roulette</h2>
                        <p className="text-neutral-400 text-sm">European Roulette • 97.3% RTP</p>
                    </div>
                </div>
            </div>

            <div className="flex justify-center mb-8">
                <div className="relative">
                    <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-3xl font-bold text-white transition-all duration-1000 shadow-lg ${isSpinning ? 'animate-spin' : 'hover:scale-105'}`}>
                        {isSpinning ? '...' : result !== null ? <span className={getNumberColor(result)}>{result}</span> : '?'}
                    </div>
                    <div className="absolute -inset-4 rounded-full border-2 border-red-500/20"></div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Choose Your Bet</label>
                        <div className="space-y-4">
                            <button
                                onClick={() => setSelectedBet('red')}
                                className={`w-full p-6 rounded-xl border-2 transition-all duration-200 ${selectedBet === 'red'
                                    ? 'border-red-500 bg-red-500/10 text-red-400'
                                    : 'border-neutral-700 text-neutral-400 hover:border-red-500/50 hover:text-red-400'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-6 h-6 bg-red-500 rounded-full"></div>
                                        <div>
                                            <div className="font-bold text-lg">Red</div>
                                            <div className="text-sm opacity-75">18 numbers</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-xl">2x</div>
                                        <div className="text-sm opacity-75">48.6%</div>
                                    </div>
                                </div>
                            </button>

                            <button
                                onClick={() => setSelectedBet('black')}
                                className={`w-full p-6 rounded-xl border-2 transition-all duration-200 ${selectedBet === 'black'
                                    ? 'border-neutral-300 bg-neutral-300/10 text-neutral-300'
                                    : 'border-neutral-700 text-neutral-400 hover:border-neutral-300/50'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-6 h-6 bg-neutral-800 rounded-full border border-neutral-600"></div>
                                        <div>
                                            <div className="font-bold text-lg">Black</div>
                                            <div className="text-sm opacity-75">18 numbers</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-xl">2x</div>
                                        <div className="text-sm opacity-75">48.6%</div>
                                    </div>
                                </div>
                            </button>

                            <button
                                onClick={() => setSelectedBet('green')}
                                className={`w-full p-6 rounded-xl border-2 transition-all duration-200 ${selectedBet === 'green'
                                    ? 'border-green-500 bg-green-500/10 text-green-400'
                                    : 'border-neutral-700 text-neutral-400 hover:border-green-500/50 hover:text-green-400'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-6 h-6 bg-green-500 rounded-full"></div>
                                        <div>
                                            <div className="font-bold text-lg">Zero</div>
                                            <div className="text-sm opacity-75">1 number</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-xl">36x</div>
                                        <div className="text-sm opacity-75">2.7%</div>
                                    </div>
                                </div>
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
                </div>

                <div className="space-y-6">
                    <div className="card-surface">
                        <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
                        <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
                        <div className="text-sm text-neutral-500">COINS</div>
                    </div>

                    <div className="card-surface status-success rounded-xl">
                        <div className="text-sm mb-2 font-medium">Potential Win</div>
                        <div className="text-3xl font-bold">
                            {selectedBet === 'green' ? (betAmount * 36).toLocaleString() : (betAmount * 2).toLocaleString()}
                        </div>
                        <div className="text-sm opacity-70">
                            COINS ({selectedBet === 'green' ? '36x' : '2x'})
                        </div>
                    </div>

                    <div className="card-surface">
                        <div className="text-lg font-semibold text-neutral-200 mb-4">Statistics</div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-neutral-400">House Edge</span>
                                <span className="text-white font-semibold">2.7%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">RTP</span>
                                <span className="text-green-400 font-semibold">97.3%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Win Chance</span>
                                <span className="text-white font-semibold">
                                    {selectedBet === 'green' ? '2.7%' : '48.6%'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <button
                    onClick={playGame}
                    disabled={isSpinning || betAmount > balance}
                    className="btn-primary w-full py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSpinning ? 'Spinning Wheel...' : `Spin for ${betAmount.toLocaleString()} coins`}
                </button>
            </div>

            {result !== null && (
                <div className="mt-6 p-6 rounded-xl text-center card-surface">
                    <div className={`text-xl font-bold ${getNumberColor(result)} mb-2`}>
                        Ball landed on: {result}
                    </div>
                    <div className="text-sm text-neutral-400">
                        {result === 0 ? 'Green (Zero)' :
                            [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(result) ? 'Red' : 'Black'}
                    </div>
                </div>
            )}
        </div>
    );
};

export default function RoulettePage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">🎯</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Roulette</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="text-neutral-400">36x multiplier • 97.3% RTP</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-neutral-400 text-lg">
                        European Roulette with 36x multiplier on single numbers and 97.3% RTP. Bet on red, black, or zero!
                    </p>
                </div>
                <RouletteGame />
            </div>
        </ProfessionalLayout>
    );
}