'use client';

import React, { FC, useState, useEffect, useCallback, useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import { useWallet } from '@solana/wallet-adapter-react';
import { useCasinoProgram } from '../../hooks/useCasinoProgram';
import { Bet, GameType } from '../../types/memecoin_casino';
import { LoadingSpinner } from '../LoadingSpinner';
import { VerifyResult } from './VerifyResult';

interface BetHistoryProps {
    className?: string;
}

interface BetWithAddress {
    address: PublicKey;
    account: Bet;
}

type SortField = 'createdAt' | 'amount' | 'gameType';
type SortDirection = 'asc' | 'desc';
type FilterGame = 'all' | GameType;
type FilterStatus = 'all' | 'resolved' | 'pending';

const ITEMS_PER_PAGE = 10;
const AUTO_REFRESH_INTERVAL = 10000; // 10 seconds
const MAX_BET_PERCENTAGE = 0.01; // 1% of pool

export const BetHistory: FC<BetHistoryProps> = ({ className = '' }) => {
    const { connected, publicKey } = useWallet();
    const { getPlayerBets, isReady } = useCasinoProgram();

    // State
    const [bets, setBets] = useState<BetWithAddress[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedBet, setSelectedBet] = useState<BetWithAddress | null>(null);
    const [showVerification, setShowVerification] = useState(false);

    // Filters and sorting
    const [sortField, setSortField] = useState<SortField>('createdAt');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [filterGame, setFilterGame] = useState<FilterGame>('all');
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);

    // Load bets
    const loadBets = useCallback(async () => {
        if (!connected || !publicKey || !isReady) {
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const playerBets = await getPlayerBets(publicKey);
            setBets(playerBets);
        } catch (err: any) {
            console.error('Failed to load bet history:', err);
            const errorMessage = err?.message || 'Failed to load bet history';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    }, [connected, publicKey, isReady, getPlayerBets]);

    // Load bets on mount and when dependencies change
    useEffect(() => {
        if (connected && publicKey && isReady) {
            loadBets();
        } else {
            setBets([]);
        }
    }, [connected, publicKey, isReady]);

    // Filter and sort bets
    const filteredAndSortedBets = useMemo(() => {
        let filtered = [...bets];

        // Apply game filter
        if (filterGame !== 'all') {
            filtered = filtered.filter(bet => bet.account.gameType === filterGame);
        }

        // Apply status filter
        if (filterStatus !== 'all') {
            if (filterStatus === 'resolved') {
                filtered = filtered.filter(bet => bet.account.result !== null);
            } else if (filterStatus === 'pending') {
                filtered = filtered.filter(bet => bet.account.result === null);
            }
        }

        // Apply search filter
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(bet =>
                bet.address.toString().toLowerCase().includes(term) ||
                bet.account.gameType.toLowerCase().includes(term) ||
                (bet.account.result?.blockhash?.toLowerCase().includes(term))
            );
        }

        // Sort
        filtered.sort((a, b) => {
            let aValue: any, bValue: any;

            switch (sortField) {
                case 'createdAt':
                    aValue = a.account.createdAt;
                    bValue = b.account.createdAt;
                    break;
                case 'amount':
                    aValue = a.account.amount;
                    bValue = b.account.amount;
                    break;
                case 'gameType':
                    aValue = a.account.gameType;
                    bValue = b.account.gameType;
                    break;
                default:
                    aValue = a.account.createdAt;
                    bValue = b.account.createdAt;
            }

            if (sortDirection === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        return filtered;
    }, [bets, filterGame, filterStatus, searchTerm, sortField, sortDirection]);

    // Paginate results
    const paginatedBets = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredAndSortedBets.slice(startIndex, endIndex);
    }, [filteredAndSortedBets, currentPage]);

    const totalPages = Math.ceil(filteredAndSortedBets.length / ITEMS_PER_PAGE);

    // Handle sort change
    const handleSortChange = useCallback((field: SortField) => {
        if (sortField === field) {
            setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('desc');
        }
        setCurrentPage(1);
    }, [sortField]);

    /**
     * Formats bet data for display based on game type
     * @param bet - The bet object containing game-specific data
     * @returns Formatted string representation of the bet
     */
    const formatBetData = useCallback((bet: Bet) => {
        switch (bet.gameType) {
            case 'CoinFlip':
                if ('coinFlip' in bet.betData) {
                    return bet.betData.coinFlip.choice ? 'Heads' : 'Tails';
                }
                return 'Unknown';
            case 'DiceRoll':
                if ('diceRoll' in bet.betData) {
                    const { target, isOver } = bet.betData.diceRoll;
                    return `${isOver ? 'Over' : 'Under'} ${target}`;
                }
                return 'Unknown';
            case 'Roulette':
                if ('roulette' in bet.betData) {
                    const rouletteBet = bet.betData.roulette.betType;
                    if ('red' in rouletteBet) return 'Red';
                    if ('black' in rouletteBet) return 'Black';
                    if ('even' in rouletteBet) return 'Even';
                    if ('odd' in rouletteBet) return 'Odd';
                    if ('number' in rouletteBet) return `Number ${rouletteBet.number.value}`;
                }
                return 'Unknown';
            default:
                return 'Unknown';
        }
    }, []);

    // Get Solana Explorer URL
    const getSolanaExplorerUrl = useCallback((address: string) => {
        return `https://explorer.solana.com/address/${address}?cluster=devnet`;
    }, []);

    // Handle verification
    const handleVerifyBet = useCallback((bet: BetWithAddress) => {
        setSelectedBet(bet);
        setShowVerification(true);
    }, []);

    if (!connected) {
        return (
            <div className={`card ${className}`}>
                <div className="text-center py-8">
                    <h2 className="text-2xl font-bold mb-4">Bet History</h2>
                    <p className="text-gray-400">Connect your wallet to view bet history</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className={`card ${className}`}>
                <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-4">
                        <span className="text-neon-green">Bet</span>
                        <span className="text-white"> History</span>
                    </h2>

                    {/* Filters and Search */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        {/* Search */}
                        <div>
                            <input
                                type="text"
                                placeholder="Search bets..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white placeholder-gray-500 focus:border-neon-green focus:outline-none"
                            />
                        </div>

                        {/* Game Filter */}
                        <div>
                            <select
                                value={filterGame}
                                onChange={(e) => setFilterGame(e.target.value as FilterGame)}
                                className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white focus:border-neon-green focus:outline-none"
                            >
                                <option value="all">All Games</option>
                                <option value="CoinFlip">Coin Flip</option>
                                <option value="DiceRoll">Dice Roll</option>
                                <option value="Roulette">Roulette</option>
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                                className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white focus:border-neon-green focus:outline-none"
                            >
                                <option value="all">All Status</option>
                                <option value="resolved">Resolved</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>

                        {/* Refresh Button */}
                        <div>
                            <button
                                onClick={loadBets}
                                disabled={loading}
                                className="w-full px-4 py-2 bg-neon-purple hover:bg-neon-purple/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
                            >
                                {loading ? 'Loading...' : 'Refresh'}
                            </button>
                        </div>
                    </div>

                    {/* Stats Summary */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-dark-bg/50 rounded-lg p-3 border border-dark-border">
                            <div className="text-sm text-gray-400">Total Bets</div>
                            <div className="text-lg font-semibold text-white">{bets.length}</div>
                        </div>
                        <div className="bg-dark-bg/50 rounded-lg p-3 border border-dark-border">
                            <div className="text-sm text-gray-400">Resolved</div>
                            <div className="text-lg font-semibold text-neon-green">
                                {bets.filter(bet => bet.account.result !== null).length}
                            </div>
                        </div>
                        <div className="bg-dark-bg/50 rounded-lg p-3 border border-dark-border">
                            <div className="text-sm text-gray-400">Pending</div>
                            <div className="text-lg font-semibold text-yellow-400">
                                {bets.filter(bet => bet.account.result === null).length}
                            </div>
                        </div>
                        <div className="bg-dark-bg/50 rounded-lg p-3 border border-dark-border">
                            <div className="text-sm text-gray-400">Win Rate</div>
                            <div className="text-lg font-semibold text-neon-purple">
                                {bets.length > 0
                                    ? `${((bets.filter(bet => bet.account.result?.playerWon).length / bets.filter(bet => bet.account.result !== null).length) * 100 || 0).toFixed(1)}%`
                                    : '0%'
                                }
                            </div>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="flex items-center justify-center py-8">
                        <LoadingSpinner />
                        <span className="ml-3 text-gray-400">Loading bet history...</span>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 mb-4">
                        <div className="text-red-400">{error}</div>
                        <button
                            onClick={loadBets}
                            className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && bets.length === 0 && (
                    <div className="text-center py-8">
                        <div className="text-gray-400 mb-4">No bets found</div>
                        <p className="text-sm text-gray-500">
                            Start playing games to see your bet history here
                        </p>
                    </div>
                )}

                {/* Bets Table */}
                {!loading && !error && filteredAndSortedBets.length > 0 && (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-dark-border">
                                        <th
                                            className="text-left py-3 px-2 cursor-pointer hover:text-neon-green transition-colors"
                                            onClick={() => handleSortChange('createdAt')}
                                        >
                                            Date {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th
                                            className="text-left py-3 px-2 cursor-pointer hover:text-neon-green transition-colors"
                                            onClick={() => handleSortChange('gameType')}
                                        >
                                            Game {sortField === 'gameType' && (sortDirection === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th className="text-left py-3 px-2">Bet Details</th>
                                        <th
                                            className="text-left py-3 px-2 cursor-pointer hover:text-neon-green transition-colors"
                                            onClick={() => handleSortChange('amount')}
                                        >
                                            Amount {sortField === 'amount' && (sortDirection === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th className="text-left py-3 px-2">Result</th>
                                        <th className="text-left py-3 px-2">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedBets.map((bet) => (
                                        <tr key={bet.address.toString()} className="border-b border-dark-border/50 hover:bg-dark-bg/30 transition-colors">
                                            <td className="py-3 px-2">
                                                <div className="text-sm">
                                                    {new Date(bet.account.createdAt * 1000).toLocaleDateString()}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {new Date(bet.account.createdAt * 1000).toLocaleTimeString()}
                                                </div>
                                            </td>
                                            <td className="py-3 px-2">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${bet.account.gameType === 'CoinFlip' ? 'bg-yellow-900/30 text-yellow-400' :
                                                    bet.account.gameType === 'DiceRoll' ? 'bg-blue-900/30 text-blue-400' :
                                                        'bg-red-900/30 text-red-400'
                                                    }`}>
                                                    {bet.account.gameType}
                                                </span>
                                            </td>
                                            <td className="py-3 px-2">
                                                <div className="text-sm">{formatBetData(bet.account)}</div>
                                            </td>
                                            <td className="py-3 px-2">
                                                <div className="text-sm font-medium">
                                                    {(bet.account.amount / 1e9).toFixed(4)}
                                                </div>
                                            </td>
                                            <td className="py-3 px-2">
                                                {bet.account.result ? (
                                                    <div className="flex items-center gap-2">
                                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${bet.account.result.playerWon
                                                            ? 'bg-green-900/30 text-green-400'
                                                            : 'bg-red-900/30 text-red-400'
                                                            }`}>
                                                            {bet.account.result.playerWon ? 'Won' : 'Lost'}
                                                        </span>
                                                        {bet.account.result.playerWon && (
                                                            <div className="text-xs text-green-400">
                                                                +{(bet.account.result.payoutAmount / 1e9).toFixed(4)}
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-900/30 text-yellow-400">
                                                        Pending
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 px-2">
                                                <div className="flex gap-2">
                                                    <a
                                                        href={getSolanaExplorerUrl(bet.address.toString())}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-neon-green hover:text-neon-green/80 underline"
                                                    >
                                                        Explorer
                                                    </a>
                                                    {bet.account.result && (
                                                        <button
                                                            onClick={() => handleVerifyBet(bet)}
                                                            className="text-xs text-neon-purple hover:text-neon-purple/80 underline"
                                                        >
                                                            Verify
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <div className="text-sm text-gray-400">
                                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedBets.length)} of {filteredAndSortedBets.length} bets
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                        disabled={currentPage === 1}
                                        className="px-3 py-1 bg-dark-bg border border-dark-border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:border-neon-green transition-colors"
                                    >
                                        Previous
                                    </button>
                                    <span className="px-3 py-1 text-sm text-gray-400">
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                        disabled={currentPage === totalPages}
                                        className="px-3 py-1 bg-dark-bg border border-dark-border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:border-neon-green transition-colors"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* No results after filtering */}
                {!loading && !error && bets.length > 0 && filteredAndSortedBets.length === 0 && (
                    <div className="text-center py-8">
                        <div className="text-gray-400 mb-4">No bets match your filters</div>
                        <button
                            onClick={() => {
                                setFilterGame('all');
                                setFilterStatus('all');
                                setSearchTerm('');
                                setCurrentPage(1);
                            }}
                            className="text-sm text-neon-green hover:text-neon-green/80 underline"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </div>

            {/* Verification Modal */}
            {showVerification && selectedBet && (
                <VerifyResult
                    bet={selectedBet}
                    onClose={() => {
                        setShowVerification(false);
                        setSelectedBet(null);
                    }}
                />
            )}
        </>
    );
};