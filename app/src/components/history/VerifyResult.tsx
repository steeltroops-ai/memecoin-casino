'use client';

import React, { FC, useMemo, useCallback } from 'react';
import { PublicKey } from '@solana/web3.js';
import { Bet } from '../../types/memecoin_casino';

interface VerifyResultProps {
    bet: {
        address: PublicKey;
        account: Bet;
    };
    onClose: () => void;
}

export const VerifyResult: FC<VerifyResultProps> = ({ bet, onClose }) => {
    const { account: betAccount } = bet;

    // Calculate verification details
    const verificationDetails = useMemo(() => {
        if (!betAccount.result) {
            return null;
        }

        const result = betAccount.result;
        const blockhash = result.blockhash;
        const randomValue = result.randomValue;
        const gameOutcome = result.gameOutcome;

        // Simulate the calculation that would have been done on-chain
        let calculationSteps: string[] = [];
        let expectedOutcome: number;
        let winCondition: string;
        let actualWin: boolean = result.playerWon;

        switch (betAccount.gameType) {
            case 'CoinFlip':
                expectedOutcome = randomValue % 2;
                calculationSteps = [
                    `1. Blockhash: ${blockhash}`,
                    `2. Random value extracted: ${randomValue}`,
                    `3. Coin flip calculation: ${randomValue} % 2 = ${expectedOutcome}`,
                    `4. Result: ${expectedOutcome === 0 ? 'Heads (0)' : 'Tails (1)'}`,
                ];
                if ('coinFlip' in betAccount.betData) {
                    const playerChoice = betAccount.betData.coinFlip.choice;
                    winCondition = `Player bet on: ${playerChoice ? 'Heads (0)' : 'Tails (1)'}`;
                } else {
                    winCondition = 'Unknown bet choice';
                }
                break;

            case 'DiceRoll':
                expectedOutcome = (randomValue % 11) + 2; // 2-12
                calculationSteps = [
                    `1. Blockhash: ${blockhash}`,
                    `2. Random value extracted: ${randomValue}`,
                    `3. Dice roll calculation: (${randomValue} % 11) + 2 = ${expectedOutcome}`,
                    `4. Result: Rolled ${expectedOutcome}`,
                ];
                if ('diceRoll' in betAccount.betData) {
                    const { target, isOver } = betAccount.betData.diceRoll;
                    winCondition = `Player bet: ${isOver ? 'Over' : 'Under'} ${target}`;
                } else {
                    winCondition = 'Unknown bet choice';
                }
                break;

            case 'Roulette':
                expectedOutcome = randomValue % 37; // 0-36
                calculationSteps = [
                    `1. Blockhash: ${blockhash}`,
                    `2. Random value extracted: ${randomValue}`,
                    `3. Roulette calculation: ${randomValue} % 37 = ${expectedOutcome}`,
                    `4. Result: Number ${expectedOutcome}`,
                ];
                if ('roulette' in betAccount.betData) {
                    const rouletteBet = betAccount.betData.roulette.betType;
                    if ('red' in rouletteBet) {
                        winCondition = 'Player bet on: Red';
                    } else if ('black' in rouletteBet) {
                        winCondition = 'Player bet on: Black';
                    } else if ('even' in rouletteBet) {
                        winCondition = 'Player bet on: Even';
                    } else if ('odd' in rouletteBet) {
                        winCondition = 'Player bet on: Odd';
                    } else if ('number' in rouletteBet) {
                        winCondition = `Player bet on: Number ${rouletteBet.number.value}`;
                    } else {
                        winCondition = 'Unknown bet choice';
                    }
                } else {
                    winCondition = 'Unknown bet choice';
                }
                break;

            default:
                expectedOutcome = gameOutcome;
                calculationSteps = [
                    `1. Blockhash: ${blockhash}`,
                    `2. Random value: ${randomValue}`,
                    `3. Game outcome: ${gameOutcome}`,
                ];
                winCondition = 'Unknown game type';
        }

        return {
            blockhash,
            randomValue,
            gameOutcome,
            expectedOutcome,
            calculationSteps,
            winCondition,
            actualWin,
            payoutAmount: result.payoutAmount,
        };
    }, [betAccount]);

    // Get Solana Explorer URLs
    const getSolanaExplorerUrl = useCallback((address: string, type: 'address' | 'tx' = 'address') => {
        const baseUrl = 'https://explorer.solana.com';
        return `${baseUrl}/${type}/${address}?cluster=devnet`;
    }, []);

    // Copy to clipboard
    const copyToClipboard = useCallback(async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            // Could add a toast notification here
        } catch (err) {
            console.error('Failed to copy to clipboard:', err);
        }
    }, []);

    if (!verificationDetails) {
        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-dark-card border border-dark-border rounded-lg max-w-md w-full p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-white">Verification Error</h3>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-white transition-colors"
                        >
                            ✕
                        </button>
                    </div>
                    <p className="text-gray-400">This bet has not been resolved yet and cannot be verified.</p>
                    <div className="mt-4">
                        <button
                            onClick={onClose}
                            className="w-full purple-button"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-dark-card border border-dark-border rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-bold">
                            <span className="text-neon-green">Provably Fair</span>
                            <span className="text-white"> Verification</span>
                        </h3>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-white transition-colors text-xl"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Bet Summary */}
                    <div className="bg-dark-bg/50 rounded-lg p-4 mb-6 border border-dark-border">
                        <h4 className="text-lg font-semibold mb-3 text-white">Bet Summary</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-400">Game:</span>
                                <span className="ml-2 text-white">{betAccount.gameType}</span>
                            </div>
                            <div>
                                <span className="text-gray-400">Amount:</span>
                                <span className="ml-2 text-white">{(betAccount.amount / 1e9).toFixed(4)} tokens</span>
                            </div>
                            <div>
                                <span className="text-gray-400">Date:</span>
                                <span className="ml-2 text-white">
                                    {new Date(betAccount.createdAt * 1000).toLocaleString()}
                                </span>
                            </div>
                            <div>
                                <span className="text-gray-400">Result:</span>
                                <span className={`ml-2 font-semibold ${verificationDetails.actualWin ? 'text-green-400' : 'text-red-400'
                                    }`}>
                                    {verificationDetails.actualWin ? 'Won' : 'Lost'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Verification Steps */}
                    <div className="bg-dark-bg/50 rounded-lg p-4 mb-6 border border-dark-border">
                        <h4 className="text-lg font-semibold mb-3 text-white">Verification Steps</h4>
                        <div className="space-y-3">
                            {verificationDetails.calculationSteps.map((step, index) => (
                                <div key={index} className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-neon-green rounded-full flex items-center justify-center text-black text-xs font-bold flex-shrink-0 mt-0.5">
                                        {index + 1}
                                    </div>
                                    <div className="text-sm text-gray-300 font-mono break-all">
                                        {step}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bet Details */}
                    <div className="bg-dark-bg/50 rounded-lg p-4 mb-6 border border-dark-border">
                        <h4 className="text-lg font-semibold mb-3 text-white">Bet Details</h4>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Player Choice:</span>
                                <span className="text-white">{verificationDetails.winCondition.replace('Player bet on: ', '')}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Game Outcome:</span>
                                <span className="text-white">{verificationDetails.gameOutcome}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Player Won:</span>
                                <span className={verificationDetails.actualWin ? 'text-green-400' : 'text-red-400'}>
                                    {verificationDetails.actualWin ? 'Yes' : 'No'}
                                </span>
                            </div>
                            {verificationDetails.actualWin && (
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Payout:</span>
                                    <span className="text-green-400">
                                        {(verificationDetails.payoutAmount / 1e9).toFixed(4)} tokens
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Blockchain Proof */}
                    <div className="bg-dark-bg/50 rounded-lg p-4 mb-6 border border-dark-border">
                        <h4 className="text-lg font-semibold mb-3 text-white">Blockchain Proof</h4>
                        <div className="space-y-3">
                            <div>
                                <div className="text-sm text-gray-400 mb-1">Bet Address:</div>
                                <div className="flex items-center gap-2">
                                    <code className="text-xs bg-black/30 px-2 py-1 rounded font-mono text-gray-300 flex-1 break-all">
                                        {bet.address.toString()}
                                    </code>
                                    <button
                                        onClick={() => copyToClipboard(bet.address.toString())}
                                        className="text-neon-green hover:text-neon-green/80 text-xs px-2 py-1 border border-neon-green/30 rounded hover:border-neon-green/50 transition-colors"
                                    >
                                        Copy
                                    </button>
                                </div>
                            </div>

                            <div>
                                <div className="text-sm text-gray-400 mb-1">Blockhash (Source of Randomness):</div>
                                <div className="flex items-center gap-2">
                                    <code className="text-xs bg-black/30 px-2 py-1 rounded font-mono text-gray-300 flex-1 break-all">
                                        {verificationDetails.blockhash}
                                    </code>
                                    <button
                                        onClick={() => copyToClipboard(verificationDetails.blockhash)}
                                        className="text-neon-green hover:text-neon-green/80 text-xs px-2 py-1 border border-neon-green/30 rounded hover:border-neon-green/50 transition-colors"
                                    >
                                        Copy
                                    </button>
                                </div>
                            </div>

                            <div>
                                <div className="text-sm text-gray-400 mb-1">Random Value:</div>
                                <code className="text-xs bg-black/30 px-2 py-1 rounded font-mono text-gray-300">
                                    {verificationDetails.randomValue}
                                </code>
                            </div>

                            <div>
                                <div className="text-sm text-gray-400 mb-1">Committed Slot:</div>
                                <code className="text-xs bg-black/30 px-2 py-1 rounded font-mono text-gray-300">
                                    {betAccount.committedSlot}
                                </code>
                            </div>
                        </div>
                    </div>

                    {/* External Links */}
                    <div className="bg-dark-bg/50 rounded-lg p-4 mb-6 border border-dark-border">
                        <h4 className="text-lg font-semibold mb-3 text-white">External Verification</h4>
                        <div className="space-y-2">
                            <a
                                href={getSolanaExplorerUrl(bet.address.toString())}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-neon-green hover:text-neon-green/80 text-sm underline"
                            >
                                View Bet Account on Solana Explorer →
                            </a>
                            <a
                                href={getSolanaExplorerUrl(verificationDetails.blockhash, 'tx')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-neon-green hover:text-neon-green/80 text-sm underline"
                            >
                                View Blockhash on Solana Explorer →
                            </a>
                        </div>
                    </div>

                    {/* How to Verify */}
                    <div className="bg-gradient-to-r from-neon-green/5 to-neon-purple/5 rounded-lg p-4 border border-neon-green/20">
                        <h4 className="text-lg font-semibold mb-3 text-white">How to Verify Independently</h4>
                        <div className="text-sm text-gray-300 space-y-2">
                            <p>
                                <strong>1.</strong> Visit the Solana Explorer links above to verify the bet account and blockhash exist on-chain.
                            </p>
                            <p>
                                <strong>2.</strong> The random value is derived from the blockhash using deterministic calculations.
                            </p>
                            <p>
                                <strong>3.</strong> The game outcome is calculated using modulo operations on the random value.
                            </p>
                            <p>
                                <strong>4.</strong> All calculations are performed on-chain and cannot be manipulated after the bet is placed.
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 mt-6">
                        <button
                            onClick={onClose}
                            className="flex-1 purple-button"
                        >
                            Close
                        </button>
                        <a
                            href={getSolanaExplorerUrl(bet.address.toString())}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 neon-button text-center"
                        >
                            View on Explorer
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};