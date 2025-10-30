import React, { useState, useEffect, useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useOptimizedCasinoProgram } from '../hooks/useOptimizedCasinoProgram';
import { LoadingSpinner } from './LoadingSpinner';
import { formatTokenAmount, formatNumber } from '../utils';
import { cacheManager } from '../utils/cache';
import { colors, spacing, borderRadius, shadows } from '../styles/tokens';

interface UserStatsProps {
    className?: string;
}

interface UserStatistics {
    totalBets: number;
    totalWagered: number;
    totalWon: number;
    netProfit: number;
    winRate: number;
    favoriteGame: string;
    longestWinStreak: number;
    longestLoseStreak: number;
}

export const UserStats: React.FC<UserStatsProps> = React.memo(({ className = '' }) => {
    const { connected, publicKey } = useWallet();
    const { getPlayerBetsCached, isReady } = useOptimizedCasinoProgram();
    const [stats, setStats] = useState<UserStatistics | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Helper functions defined first to avoid hoisting issues
    const getMostPlayedGame = useCallback((bets: { address: any; account: any }[]): string => {
        if (bets.length === 0) return 'None';

        const gameCounts = bets.reduce((acc: Record<string, number>, bet: any) => {
            acc[bet.account.gameType] = (acc[bet.account.gameType] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(gameCounts).reduce((a, b) =>
            gameCounts[a[0]] > gameCounts[b[0]] ? a : b
        )[0];
    }, []);

    const calculateWinStreak = useCallback((bets: { address: any; account: any }[], isWinStreak: boolean): number => {
        if (bets.length === 0) return 0;

        let maxStreak = 0;
        let currentStreak = 0;

        for (const bet of bets) {
            const isWin = bet.account.result?.playerWon || false;

            if (isWin === isWinStreak) {
                currentStreak++;
                maxStreak = Math.max(maxStreak, currentStreak);
            } else {
                currentStreak = 0;
            }
        }

        return maxStreak;
    }, []);

    const fetchUserStats = useCallback(async () => {
        if (!connected || !publicKey || !isReady) {
            setStats(null);
            return;
        }

        // Check cache first
        const cachedStats = cacheManager.getUserStats(publicKey);
        if (cachedStats) {
            setStats(cachedStats);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const bets = await getPlayerBetsCached(publicKey);

            // Calculate statistics from bets
            const statistics: UserStatistics = {
                totalBets: bets.length,
                totalWagered: bets.reduce((sum: number, bet: any) => sum + bet.account.amount, 0),
                totalWon: bets.reduce((sum: number, bet: any) => sum + (bet.account.result?.payoutAmount || 0), 0),
                netProfit: bets.reduce((sum: number, bet: any) => sum + ((bet.account.result?.payoutAmount || 0) - bet.account.amount), 0),
                winRate: bets.length > 0 ? (bets.filter((bet: any) => bet.account.result?.playerWon).length / bets.length) * 100 : 0,
                favoriteGame: getMostPlayedGame(bets),
                longestWinStreak: calculateWinStreak(bets, true),
                longestLoseStreak: calculateWinStreak(bets, false),
            };

            setStats(statistics);
            // Cache the calculated stats
            cacheManager.setUserStats(publicKey, statistics);
        } catch (err: any) {
            console.error('Failed to fetch user stats:', err);
            setError(err.message || 'Failed to load statistics');
        } finally {
            setLoading(false);
        }
    }, [connected, publicKey, isReady, getPlayerBetsCached, getMostPlayedGame, calculateWinStreak]);

    useEffect(() => {
        fetchUserStats();
    }, [fetchUserStats]);

    const cardStyle = {
        background: colors.primary.white,
        border: `1px solid ${colors.secondary.darkGray}`,
        borderRadius: borderRadius.lg,
        padding: spacing[6],
        boxShadow: shadows.md,
    };

    const statCardStyle = {
        background: colors.secondary.lightGray,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        border: `1px solid ${colors.secondary.darkGray}`,
        transition: 'all 0.25s ease-in-out',
    };

    if (!connected) {
        return (
            <div style={cardStyle} className={className}>
                <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    color: colors.primary.black,
                    marginBottom: spacing[4]
                }}>
                    User Statistics
                </h3>
                <div style={{ textAlign: 'center', padding: `${spacing[8]} 0` }}>
                    <p style={{ color: colors.gray[600] }}>Connect your wallet to view your statistics</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div style={cardStyle} className={className}>
                <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    color: colors.primary.black,
                    marginBottom: spacing[4]
                }}>
                    User Statistics
                </h3>
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    padding: `${spacing[8]} 0`
                }}>
                    <LoadingSpinner />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={cardStyle} className={className}>
                <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    color: colors.primary.black,
                    marginBottom: spacing[4]
                }}>
                    User Statistics
                </h3>
                <div style={{ textAlign: 'center', padding: `${spacing[8]} 0` }}>
                    <p style={{ color: colors.status.error }}>{error}</p>
                </div>
            </div>
        );
    }

    if (!stats || stats.totalBets === 0) {
        return (
            <div style={cardStyle} className={className}>
                <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    color: colors.primary.black,
                    marginBottom: spacing[4]
                }}>
                    User Statistics
                </h3>
                <div style={{ textAlign: 'center', padding: `${spacing[8]} 0` }}>
                    <p style={{ color: colors.gray[600] }}>No betting history found</p>
                    <p style={{
                        fontSize: '0.875rem',
                        color: colors.gray[500],
                        marginTop: spacing[2]
                    }}>
                        Place your first bet to see statistics
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={cardStyle} className={className}>
            <h3 style={{
                fontSize: '1.25rem',
                fontWeight: 'bold',
                color: colors.primary.black,
                marginBottom: spacing[6]
            }}>
                User Statistics
            </h3>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: spacing[4],
                marginBottom: spacing[6]
            }}>
                <div style={statCardStyle}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600],
                        marginBottom: spacing[1]
                    }}>
                        Total Bets
                    </div>
                    <div style={{
                        fontSize: '1.5rem',
                        fontWeight: 'bold',
                        color: colors.primary.black
                    }}>
                        {formatNumber(stats.totalBets)}
                    </div>
                </div>

                <div style={statCardStyle}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600],
                        marginBottom: spacing[1]
                    }}>
                        Total Wagered
                    </div>
                    <div style={{
                        fontSize: '1.5rem',
                        fontWeight: 'bold',
                        color: colors.primary.black
                    }}>
                        {formatTokenAmount(stats.totalWagered)}
                    </div>
                </div>

                <div style={statCardStyle}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600],
                        marginBottom: spacing[1]
                    }}>
                        Total Won
                    </div>
                    <div style={{
                        fontSize: '1.5rem',
                        fontWeight: 'bold',
                        color: colors.status.success
                    }}>
                        {formatTokenAmount(stats.totalWon)}
                    </div>
                </div>

                <div style={statCardStyle}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600],
                        marginBottom: spacing[1]
                    }}>
                        Net Profit
                    </div>
                    <div style={{
                        fontSize: '1.5rem',
                        fontWeight: 'bold',
                        color: stats.netProfit >= 0 ? colors.status.success : colors.status.error
                    }}>
                        {stats.netProfit >= 0 ? '+' : ''}
                        {formatTokenAmount(stats.netProfit)}
                    </div>
                </div>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: spacing[4]
            }}>
                <div style={statCardStyle}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600],
                        marginBottom: spacing[1]
                    }}>
                        Win Rate
                    </div>
                    <div style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        color: colors.blue.primary
                    }}>
                        {stats.winRate.toFixed(1)}%
                    </div>
                </div>

                <div style={statCardStyle}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600],
                        marginBottom: spacing[1]
                    }}>
                        Favorite Game
                    </div>
                    <div style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        color: colors.blue.bright
                    }}>
                        {stats.favoriteGame}
                    </div>
                </div>

                <div style={statCardStyle}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600],
                        marginBottom: spacing[1]
                    }}>
                        Best Win Streak
                    </div>
                    <div style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        color: colors.status.success
                    }}>
                        {stats.longestWinStreak}
                    </div>
                </div>

                <div style={statCardStyle}>
                    <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600],
                        marginBottom: spacing[1]
                    }}>
                        Worst Lose Streak
                    </div>
                    <div style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        color: colors.status.error
                    }}>
                        {stats.longestLoseStreak}
                    </div>
                </div>
            </div>
        </div>
    );
});

UserStats.displayName = 'UserStats';