'use client';

import React, { FC, useState, useEffect, useCallback, useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import { useWallet } from '@solana/wallet-adapter-react';
import { useCasinoProgram } from '../../hooks/useCasinoProgram';
import { Bet, GameType } from '../../types/memecoin_casino';
import { LoadingSpinner } from '../LoadingSpinner';
import { VerifyResult } from './VerifyResult';
import { colors, spacing, borderRadius, shadows, typography } from '../../styles/tokens';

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

export const BetHistoryRedesigned: FC<BetHistoryProps> = ({ className = '' }) => {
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

    // Styles
    const cardStyle = {
        background: colors.primary.white,
        border: `1px solid ${colors.secondary.darkGray}`,
        borderRadius: borderRadius.lg,
        padding: spacing[6],
        boxShadow: shadows.md,
    };

    const filterCardStyle = {
        background: colors.secondary.lightGray,
        border: `1px solid ${colors.secondary.darkGray}`,
        borderRadius: borderRadius.md,
        padding: spacing[3],
    };

    const inputStyle = {
        width: '100%',
        padding: `${spacing[2]} ${spacing[3]}`,
        background: colors.primary.white,
        border: `1px solid ${colors.secondary.darkGray}`,
        borderRadius: borderRadius.md,
        fontSize: typography.fontSize.sm,
        color: colors.primary.black,
        outline: 'none',
        transition: 'border-color 0.25s ease-in-out',
    };

    const buttonStyle = {
        padding: `${spacing[2]} ${spacing[4]}`,
        background: colors.blue.primary,
        color: colors.primary.white,
        border: 'none',
        borderRadius: borderRadius.md,
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        cursor: 'pointer',
        transition: 'all 0.25s ease-in-out',
    };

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
    }, [connected, publicKey, isReady, loadBets]);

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

    // Format bet data for display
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
            <div style={cardStyle} className={className}>
                <div style={{ textAlign: 'center', padding: `${spacing[8]} 0` }}>
                    <h2 style={{
                        fontSize: typography.fontSize['2xl'],
                        fontWeight: typography.fontWeight.bold,
                        marginBottom: spacing[4],
                        color: colors.primary.black
                    }}>
                        Bet History
                    </h2>
                    <p style={{ color: colors.gray[600] }}>Connect your wallet to view bet history</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <div style={cardStyle} className={className}>
                <div style={{ marginBottom: spacing[6] }}>
                    <h2 style={{
                        fontSize: typography.fontSize['2xl'],
                        fontWeight: typography.fontWeight.bold,
                        marginBottom: spacing[4],
                        color: colors.primary.black
                    }}>
                        Bet History
                    </h2>

                    {/* Filters and Search */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: spacing[4],
                        marginBottom: spacing[4]
                    }}>
                        {/* Search */}
                        <div>
                            <input
                                type="text"
                                placeholder="Search bets..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={inputStyle}
                                onFocus={(e) => e.target.style.borderColor = colors.blue.primary}
                                onBlur={(e) => e.target.style.borderColor = colors.secondary.darkGray}
                            />
                        </div>

                        {/* Game Filter */}
                        <div>
                            <select
                                value={filterGame}
                                onChange={(e) => setFilterGame(e.target.value as FilterGame)}
                                style={inputStyle}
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
                                style={inputStyle}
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
                                style={{
                                    ...buttonStyle,
                                    width: '100%',
                                    opacity: loading ? 0.5 : 1,
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                }}
                                onMouseEnter={(e) => {
                                    if (!loading) {
                                        e.currentTarget.style.background = colors.blue.secondary;
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!loading) {
                                        e.currentTarget.style.background = colors.blue.primary;
                                    }
                                }}
                            >
                                {loading ? 'Loading...' : 'Refresh'}
                            </button>
                        </div>
                    </div>

                    {/* Stats Summary */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: spacing[4],
                        marginBottom: spacing[6]
                    }}>
                        <div style={filterCardStyle}>
                            <div style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.gray[600],
                                marginBottom: spacing[1]
                            }}>
                                Total Bets
                            </div>
                            <div style={{
                                fontSize: typography.fontSize.lg,
                                fontWeight: typography.fontWeight.semibold,
                                color: colors.primary.black
                            }}>
                                {bets.length}
                            </div>
                        </div>
                        <div style={filterCardStyle}>
                            <div style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.gray[600],
                                marginBottom: spacing[1]
                            }}>
                                Resolved
                            </div>
                            <div style={{
                                fontSize: typography.fontSize.lg,
                                fontWeight: typography.fontWeight.semibold,
                                color: colors.status.success
                            }}>
                                {bets.filter(bet => bet.account.result !== null).length}
                            </div>
                        </div>
                        <div style={filterCardStyle}>
                            <div style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.gray[600],
                                marginBottom: spacing[1]
                            }}>
                                Pending
                            </div>
                            <div style={{
                                fontSize: typography.fontSize.lg,
                                fontWeight: typography.fontWeight.semibold,
                                color: colors.status.warning
                            }}>
                                {bets.filter(bet => bet.account.result === null).length}
                            </div>
                        </div>
                        <div style={filterCardStyle}>
                            <div style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.gray[600],
                                marginBottom: spacing[1]
                            }}>
                                Win Rate
                            </div>
                            <div style={{
                                fontSize: typography.fontSize.lg,
                                fontWeight: typography.fontWeight.semibold,
                                color: colors.blue.primary
                            }}>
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
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: `${spacing[8]} 0`
                    }}>
                        <LoadingSpinner />
                        <span style={{
                            marginLeft: spacing[3],
                            color: colors.gray[600]
                        }}>
                            Loading bet history...
                        </span>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div style={{
                        background: `${colors.status.error}20`,
                        border: `1px solid ${colors.status.error}`,
                        borderRadius: borderRadius.lg,
                        padding: spacing[4],
                        marginBottom: spacing[4],
                    }}>
                        <div style={{ color: colors.status.error }}>{error}</div>
                        <button
                            onClick={loadBets}
                            style={{
                                marginTop: spacing[2],
                                fontSize: typography.fontSize.sm,
                                color: colors.status.error,
                                background: 'none',
                                border: 'none',
                                textDecoration: 'underline',
                                cursor: 'pointer',
                            }}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && bets.length === 0 && (
                    <div style={{ textAlign: 'center', padding: `${spacing[8]} 0` }}>
                        <div style={{
                            color: colors.gray[600],
                            marginBottom: spacing[4]
                        }}>
                            No bets found
                        </div>
                        <p style={{
                            fontSize: typography.fontSize.sm,
                            color: colors.gray[500]
                        }}>
                            Start playing games to see your bet history here
                        </p>
                    </div>
                )}

                {/* Bets Table */}
                {!loading && !error && filteredAndSortedBets.length > 0 && (
                    <>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: `1px solid ${colors.secondary.darkGray}` }}>
                                        <th
                                            style={{
                                                textAlign: 'left',
                                                padding: `${spacing[3]} ${spacing[2]}`,
                                                cursor: 'pointer',
                                                color: colors.primary.black,
                                                fontWeight: typography.fontWeight.semibold,
                                                transition: 'color 0.25s ease-in-out',
                                            }}
                                            onClick={() => handleSortChange('createdAt')}
                                            onMouseEnter={(e) => e.currentTarget.style.color = colors.blue.primary}
                                            onMouseLeave={(e) => e.currentTarget.style.color = colors.primary.black}
                                        >
                                            Date {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th
                                            style={{
                                                textAlign: 'left',
                                                padding: `${spacing[3]} ${spacing[2]}`,
                                                cursor: 'pointer',
                                                color: colors.primary.black,
                                                fontWeight: typography.fontWeight.semibold,
                                                transition: 'color 0.25s ease-in-out',
                                            }}
                                            onClick={() => handleSortChange('gameType')}
                                            onMouseEnter={(e) => e.currentTarget.style.color = colors.blue.primary}
                                            onMouseLeave={(e) => e.currentTarget.style.color = colors.primary.black}
                                        >
                                            Game {sortField === 'gameType' && (sortDirection === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th style={{
                                            textAlign: 'left',
                                            padding: `${spacing[3]} ${spacing[2]}`,
                                            color: colors.primary.black,
                                            fontWeight: typography.fontWeight.semibold,
                                        }}>
                                            Bet Details
                                        </th>
                                        <th
                                            style={{
                                                textAlign: 'left',
                                                padding: `${spacing[3]} ${spacing[2]}`,
                                                cursor: 'pointer',
                                                color: colors.primary.black,
                                                fontWeight: typography.fontWeight.semibold,
                                                transition: 'color 0.25s ease-in-out',
                                            }}
                                            onClick={() => handleSortChange('amount')}
                                            onMouseEnter={(e) => e.currentTarget.style.color = colors.blue.primary}
                                            onMouseLeave={(e) => e.currentTarget.style.color = colors.primary.black}
                                        >
                                            Amount {sortField === 'amount' && (sortDirection === 'asc' ? '↑' : '↓')}
                                        </th>
                                        <th style={{
                                            textAlign: 'left',
                                            padding: `${spacing[3]} ${spacing[2]}`,
                                            color: colors.primary.black,
                                            fontWeight: typography.fontWeight.semibold,
                                        }}>
                                            Result
                                        </th>
                                        <th style={{
                                            textAlign: 'left',
                                            padding: `${spacing[3]} ${spacing[2]}`,
                                            color: colors.primary.black,
                                            fontWeight: typography.fontWeight.semibold,
                                        }}>
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedBets.map((bet) => (
                                        <tr
                                            key={bet.address.toString()}
                                            style={{
                                                borderBottom: `1px solid ${colors.gray[200]}`,
                                                transition: 'background-color 0.25s ease-in-out',
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.gray[50]}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <td style={{ padding: `${spacing[3]} ${spacing[2]}` }}>
                                                <div style={{ fontSize: typography.fontSize.sm, color: colors.primary.black }}>
                                                    {new Date(bet.account.createdAt * 1000).toLocaleDateString()}
                                                </div>
                                                <div style={{ fontSize: typography.fontSize.xs, color: colors.gray[500] }}>
                                                    {new Date(bet.account.createdAt * 1000).toLocaleTimeString()}
                                                </div>
                                            </td>
                                            <td style={{ padding: `${spacing[3]} ${spacing[2]}` }}>
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    padding: `${spacing[1]} ${spacing[2]}`,
                                                    borderRadius: borderRadius.full,
                                                    fontSize: typography.fontSize.xs,
                                                    fontWeight: typography.fontWeight.medium,
                                                    background: bet.account.gameType === 'CoinFlip' ? `${colors.status.warning}20` :
                                                        bet.account.gameType === 'DiceRoll' ? `${colors.blue.primary}20` :
                                                            `${colors.status.error}20`,
                                                    color: bet.account.gameType === 'CoinFlip' ? colors.status.warning :
                                                        bet.account.gameType === 'DiceRoll' ? colors.blue.primary :
                                                            colors.status.error,
                                                }}>
                                                    {bet.account.gameType}
                                                </span>
                                            </td>
                                            <td style={{ padding: `${spacing[3]} ${spacing[2]}` }}>
                                                <div style={{ fontSize: typography.fontSize.sm, color: colors.primary.black }}>
                                                    {formatBetData(bet.account)}
                                                </div>
                                            </td>
                                            <td style={{ padding: `${spacing[3]} ${spacing[2]}` }}>
                                                <div style={{
                                                    fontSize: typography.fontSize.sm,
                                                    fontWeight: typography.fontWeight.medium,
                                                    color: colors.primary.black
                                                }}>
                                                    {(bet.account.amount / 1e9).toFixed(4)}
                                                </div>
                                            </td>
                                            <td style={{ padding: `${spacing[3]} ${spacing[2]}` }}>
                                                {bet.account.result ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: spacing[2] }}>
                                                        <span style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            padding: `${spacing[1]} ${spacing[2]}`,
                                                            borderRadius: borderRadius.full,
                                                            fontSize: typography.fontSize.xs,
                                                            fontWeight: typography.fontWeight.medium,
                                                            background: bet.account.result.playerWon ? `${colors.status.success}20` : `${colors.status.error}20`,
                                                            color: bet.account.result.playerWon ? colors.status.success : colors.status.error,
                                                        }}>
                                                            {bet.account.result.playerWon ? 'Won' : 'Lost'}
                                                        </span>
                                                        {bet.account.result.playerWon && (
                                                            <div style={{
                                                                fontSize: typography.fontSize.xs,
                                                                color: colors.status.success
                                                            }}>
                                                                +{(bet.account.result.payoutAmount / 1e9).toFixed(4)}
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        padding: `${spacing[1]} ${spacing[2]}`,
                                                        borderRadius: borderRadius.full,
                                                        fontSize: typography.fontSize.xs,
                                                        fontWeight: typography.fontWeight.medium,
                                                        background: `${colors.status.warning}20`,
                                                        color: colors.status.warning,
                                                    }}>
                                                        Pending
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ padding: `${spacing[3]} ${spacing[2]}` }}>
                                                <div style={{ display: 'flex', gap: spacing[2] }}>
                                                    <a
                                                        href={getSolanaExplorerUrl(bet.address.toString())}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={{
                                                            fontSize: typography.fontSize.xs,
                                                            color: colors.blue.primary,
                                                            textDecoration: 'underline',
                                                            transition: 'color 0.25s ease-in-out',
                                                        }}
                                                        onMouseEnter={(e) => e.currentTarget.style.color = colors.blue.secondary}
                                                        onMouseLeave={(e) => e.currentTarget.style.color = colors.blue.primary}
                                                    >
                                                        Explorer
                                                    </a>
                                                    {bet.account.result && (
                                                        <button
                                                            onClick={() => handleVerifyBet(bet)}
                                                            style={{
                                                                fontSize: typography.fontSize.xs,
                                                                color: colors.blue.bright,
                                                                background: 'none',
                                                                border: 'none',
                                                                textDecoration: 'underline',
                                                                cursor: 'pointer',
                                                                transition: 'color 0.25s ease-in-out',
                                                            }}
                                                            onMouseEnter={(e) => e.currentTarget.style.color = colors.blue.secondary}
                                                            onMouseLeave={(e) => e.currentTarget.style.color = colors.blue.bright}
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
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginTop: spacing[6]
                            }}>
                                <div style={{
                                    fontSize: typography.fontSize.sm,
                                    color: colors.gray[600]
                                }}>
                                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedBets.length)} of {filteredAndSortedBets.length} bets
                                </div>
                                <div style={{ display: 'flex', gap: spacing[2] }}>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                        disabled={currentPage === 1}
                                        style={{
                                            padding: `${spacing[1]} ${spacing[3]}`,
                                            background: colors.secondary.lightGray,
                                            border: `1px solid ${colors.secondary.darkGray}`,
                                            borderRadius: borderRadius.md,
                                            fontSize: typography.fontSize.sm,
                                            color: colors.primary.black,
                                            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                                            opacity: currentPage === 1 ? 0.5 : 1,
                                            transition: 'all 0.25s ease-in-out',
                                        }}
                                        onMouseEnter={(e) => {
                                            if (currentPage !== 1) {
                                                e.currentTarget.style.borderColor = colors.blue.primary;
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (currentPage !== 1) {
                                                e.currentTarget.style.borderColor = colors.secondary.darkGray;
                                            }
                                        }}
                                    >
                                        Previous
                                    </button>
                                    <span style={{
                                        padding: `${spacing[1]} ${spacing[3]}`,
                                        fontSize: typography.fontSize.sm,
                                        color: colors.gray[600]
                                    }}>
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                        disabled={currentPage === totalPages}
                                        style={{
                                            padding: `${spacing[1]} ${spacing[3]}`,
                                            background: colors.secondary.lightGray,
                                            border: `1px solid ${colors.secondary.darkGray}`,
                                            borderRadius: borderRadius.md,
                                            fontSize: typography.fontSize.sm,
                                            color: colors.primary.black,
                                            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                                            opacity: currentPage === totalPages ? 0.5 : 1,
                                            transition: 'all 0.25s ease-in-out',
                                        }}
                                        onMouseEnter={(e) => {
                                            if (currentPage !== totalPages) {
                                                e.currentTarget.style.borderColor = colors.blue.primary;
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (currentPage !== totalPages) {
                                                e.currentTarget.style.borderColor = colors.secondary.darkGray;
                                            }
                                        }}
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
                    <div style={{ textAlign: 'center', padding: `${spacing[8]} 0` }}>
                        <div style={{
                            color: colors.gray[600],
                            marginBottom: spacing[4]
                        }}>
                            No bets match your filters
                        </div>
                        <button
                            onClick={() => {
                                setFilterGame('all');
                                setFilterStatus('all');
                                setSearchTerm('');
                                setCurrentPage(1);
                            }}
                            style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.blue.primary,
                                background: 'none',
                                border: 'none',
                                textDecoration: 'underline',
                                cursor: 'pointer',
                                transition: 'color 0.25s ease-in-out',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = colors.blue.secondary}
                            onMouseLeave={(e) => e.currentTarget.style.color = colors.blue.primary}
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