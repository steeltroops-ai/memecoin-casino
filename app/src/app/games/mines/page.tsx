'use client';

import React, { useState, useEffect } from 'react';
import ProfessionalLayout from '../../../components/ui/ProfessionalLayout';

const MinesGame = () => {
    const [grid, setGrid] = useState<Array<{ revealed: boolean; isMine: boolean; isGem: boolean }>>([]);
    const [gameStarted, setGameStarted] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [won, setWon] = useState(false);
    const [betAmount, setBetAmount] = useState(100);
    const [balance, setBalance] = useState(10000);
    const [mineCount, setMineCount] = useState(3);
    const [gemsFound, setGemsFound] = useState(0);
    const [multiplier, setMultiplier] = useState(1.0);

    const initializeGrid = () => {
        const newGrid = Array(25).fill(null).map(() => ({
            revealed: false,
            isMine: false,
            isGem: false
        }));

        // Place mines randomly
        const minePositions = new Set();
        while (minePositions.size < mineCount) {
            minePositions.add(Math.floor(Math.random() * 25));
        }

        minePositions.forEach(pos => {
            newGrid[pos].isMine = true;
        });

        // Set gems in non-mine positions
        newGrid.forEach((cell, index) => {
            if (!cell.isMine) {
                cell.isGem = true;
            }
        });

        setGrid(newGrid);
    };

    const startGame = () => {
        if (betAmount > balance) return;

        setGameStarted(true);
        setGameOver(false);
        setWon(false);
        setGemsFound(0);
        setMultiplier(1.0);
        initializeGrid();
    };

    const revealCell = (index: number) => {
        if (!gameStarted || gameOver || grid[index].revealed) return;

        const newGrid = [...grid];
        newGrid[index].revealed = true;

        if (newGrid[index].isMine) {
            // Hit a mine - game over
            setGameOver(true);
            setBalance(prev => prev - betAmount);
            // Reveal all mines
            newGrid.forEach(cell => {
                if (cell.isMine) cell.revealed = true;
            });
        } else {
            // Found a gem
            const newGemsFound = gemsFound + 1;
            setGemsFound(newGemsFound);

            // Calculate multiplier based on gems found and mines
            const totalGems = 25 - mineCount;
            const newMultiplier = calculateMultiplier(newGemsFound, mineCount, totalGems);
            setMultiplier(newMultiplier);
        }

        setGrid(newGrid);
    };

    const calculateMultiplier = (gems: number, mines: number, totalGems: number) => {
        if (gems === 0) return 1.0;

        let mult = 1.0;
        for (let i = 0; i < gems; i++) {
            mult *= (totalGems + mines - i) / (totalGems - i);
        }
        return mult * 0.99; // 1% house edge
    };

    const cashOut = () => {
        if (!gameStarted || gameOver || gemsFound === 0) return;

        setGameOver(true);
        setWon(true);
        setBalance(prev => prev + (betAmount * multiplier) - betAmount);
    };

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
                                disabled={gameStarted && !gameOver}
                            />
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 font-medium">
                                COINS
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-lg font-semibold text-neutral-200 mb-4">Mines</label>
                        <select
                            value={mineCount}
                            onChange={(e) => setMineCount(parseInt(e.target.value))}
                            className="input-modern w-full"
                            disabled={gameStarted && !gameOver}
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                <option key={num} value={num}>{num} Mine{num > 1 ? 's' : ''}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-4">
                        {!gameStarted || gameOver ? (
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
                                disabled={gemsFound === 0}
                                className="btn-secondary w-full py-4 text-lg font-semibold bg-green-600 hover:bg-green-500"
                            >
                                Cash Out ({(betAmount * multiplier).toLocaleString()} coins)
                            </button>
                        )}
                    </div>

                    <div className="card-surface">
                        <div className="text-sm text-neutral-400 mb-2">Your Balance</div>
                        <div className="text-3xl font-bold text-white">{balance.toLocaleString()}</div>
                        <div className="text-sm text-neutral-500">COINS</div>
                    </div>

                    <div className="card-surface">
                        <div className="text-lg font-semibold text-neutral-200 mb-4">Game Stats</div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Gems Found</span>
                                <span className="text-green-400 font-semibold">{gemsFound}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Multiplier</span>
                                <span className="text-blue-400 font-semibold">{multiplier.toFixed(2)}x</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-400">Potential Win</span>
                                <span className="text-white font-semibold">{(betAmount * multiplier).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Game Grid */}
                <div className="lg:col-span-2">
                    <div className="grid grid-cols-5 gap-2 mb-6">
                        {grid.map((cell, index) => (
                            <button
                                key={index}
                                onClick={() => revealCell(index)}
                                disabled={!gameStarted || gameOver || cell.revealed}
                                className={`aspect-square rounded-lg border-2 transition-all duration-200 text-2xl font-bold ${cell.revealed
                                        ? cell.isMine
                                            ? 'bg-red-500 border-red-400 text-white'
                                            : 'bg-green-500 border-green-400 text-white'
                                        : 'bg-neutral-800 border-neutral-700 hover:border-blue-500 hover:bg-neutral-700'
                                    }`}
                            >
                                {cell.revealed && (cell.isMine ? '💣' : '💎')}
                            </button>
                        ))}
                    </div>

                    {gameOver && (
                        <div className={`p-6 rounded-xl text-center ${won ? 'status-success' : 'status-error'}`}>
                            <div className="text-xl font-bold mb-2">
                                {won
                                    ? `You won ${(betAmount * multiplier).toLocaleString()} coins!`
                                    : `You lost ${betAmount.toLocaleString()} coins!`
                                }
                            </div>
                            <div className="text-sm opacity-75">
                                {won
                                    ? `Found ${gemsFound} gems with ${multiplier.toFixed(2)}x multiplier`
                                    : 'Hit a mine! Better luck next time.'
                                }
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default function MinesPage() {
    return (
        <ProfessionalLayout>
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center">
                            <span className="text-white text-2xl">💎</span>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-gradient-primary">Mines</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">HOT</span>
                                <span className="text-neutral-400">Up to 24.75x multiplier</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-neutral-400 text-lg">
                        Find gems while avoiding mines! The more gems you find, the higher your multiplier. Cash out anytime to secure your winnings.
                    </p>
                </div>
                <MinesGame />
            </div>
        </ProfessionalLayout>
    );
}