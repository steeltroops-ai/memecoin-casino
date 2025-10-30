'use client';

import React, { FC, useState, useEffect, useCallback, useMemo } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useOptimizedCasinoProgram } from '../../hooks/useOptimizedCasinoProgram';
import { LoadingSpinner } from '../LoadingSpinner';
import { formatTokenAmount, formatNumber } from '../../utils';
import { colors, spacing, borderRadius, shadows, typography } from '../../styles/tokens';

interface PerformanceMetricsProps {
    className?: string;
}

interface PerformanceData {
    totalBets: number;
    totalWagered: number;
    totalWon: number;
    netProfit: number;
    winRate: number;
    averageBetSize: number;
    biggestWin: number;
    biggestLoss: number;
    profitByGame: Record<string, number>;
    dailyPerformance: Array<{
        date: string;
        profit: number;
        bets: number;
        winRate: number;
    }>;
    streakData: {
        currentStreak: number;
        currentStreakType: 'win' | 'loss';
        longestWinStreak: number;
        longestLossStreak: number;
    };
}

export const PerformanceMetrics: FC<PerformanceMetricsProps> = ({ className = '' }) => {
    const { connected, publicKey } = useWallet();
    const { getPlayerBetsCached, isReady } = useOptimizedCasinoProgram();
    const [performance, setPerformance] = useState<PerformanceData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

    // Styles
    const cardStyle = {
        background: colors.primary.white,
        border: `1px solid ${colors.secondary.darkGray}`,
        borderRadius: borderRadius.lg,
        padding: spacing[6],
        boxShadow: shadows.md,
    };

    const metricCardStyle = {
        background: colors.secondary.lightGray,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        border: `1px solid ${colors.secondary.darkGray}`,
        transition: 'all 0.25s ease-in-out',
    };

    const chartContainerStyle = {
        background: colors.primary.white,
        border: `1px solid ${colors.secondary.darkGray}`,
        borderRadius: borderRadius.md,
        padding: spacing[4],
        height: '200px',
        position: 'relative' as const,
    };

    // Calculate performance metrics
    const calculatePerformance = useCallback((bets: any[]): PerformanceData => {
        if (bets.length === 0) {
            return {
                totalBets: 0,
                totalWagered: 0,
                totalWon: 0,
                netProfit: 0,
                winRate: 0,
                averageBetSize: 0,
                biggestWin: 0,
                biggestLoss: 0,
                profitByGame: {},
                dailyPerformance: [],
                streakData: {
                    currentStreak: 0,
                    currentStreakType: 'win',
                    longestWinStreak: 0,
                    longestLossStreak: 0,
                },
            };
        }

        // Filter by time range
        const now = Date.now();
        const timeRangeMs = {
            '7d': 7 * 24 * 60 * 60 * 1000,
            '30d': 30 * 24 * 60 * 60 * 1000,
            '90d': 90 * 24 * 60 * 60 * 1000,
            'all': Infinity,
        };

        const filteredBets = timeRange === 'all' ? bets : bets.filter(bet =>
            (now - bet.account.createdAt * 1000) <= timeRangeMs[timeRange]
        );

        const resolvedBets = filteredBets.filter(bet => bet.account.result !== null);
        const totalWagered = filteredBets.reduce((sum, bet) => sum + bet.account.amount, 0);
        const totalWon = resolvedBets.reduce((sum, bet) => sum + (bet.account.result?.payoutAmount || 0), 0);
        const netProfit = totalWon - totalWagered;
        const winRate = resolvedBets.length > 0 ? (resolvedBets.filter(bet => bet.account.result?.playerWon).length / resolvedBets.length) * 100 : 0;

        // Calculate biggest win/loss
        let biggestWin = 0;
        let biggestLoss = 0;
        resolvedBets.forEach(bet => {
            const profit = (bet.account.result?.payoutAmount || 0) - bet.account.amount;
            if (profit > biggestWin) biggestWin = profit;
            if (profit < biggestLoss) biggestLoss = Math.abs(profit);
        });

        // Calculate profit by game
        const profitByGame: Record<string, number> = {};
        resolvedBets.forEach(bet => {
            const gameType = bet.account.gameType;
            const profit = (bet.account.result?.payoutAmount || 0) - bet.account.amount;
            profitByGame[gameType] = (profitByGame[gameType] || 0) + profit;
        });

        // Calculate daily performance
        const dailyData: Record<string, { profit: number; bets: number; wins: number }> = {};
        filteredBets.forEach(bet => {
            const date = new Date(bet.account.createdAt * 1000).toISOString().split('T')[0];
            if (!dailyData[date]) {
                dailyData[date] = { profit: 0, bets: 0, wins: 0 };
            }
            dailyData[date].bets++;
            if (bet.account.result) {
                const profit = (bet.account.result.payoutAmount || 0) - bet.account.amount;
                dailyData[date].profit += profit;
                if (bet.account.result.playerWon) {
                    dailyData[date].wins++;
                }
            }
        });

        const dailyPerformance = Object.entries(dailyData)
            .map(([date, data]) => ({
                date,
                profit: data.profit,
                bets: data.bets,
                winRate: data.bets > 0 ? (data.wins / data.bets) * 100 : 0,
            }))
            .sort((a, b) => a.date.localeCompare(b.date));

        // Calculate streak data
        let currentStreak = 0;
        let currentStreakType: 'win' | 'loss' = 'win';
        let longestWinStreak = 0;
        let longestLossStreak = 0;
        let tempWinStreak = 0;
        let tempLossStreak = 0;

        const sortedBets = [...resolvedBets].sort((a, b) => b.account.createdAt - a.account.createdAt);

        for (let i = 0; i < sortedBets.length; i++) {
            const bet = sortedBets[i];
            const isWin = bet.account.result?.playerWon || false;

            if (i === 0) {
                currentStreakType = isWin ? 'win' : 'loss';
                currentStreak = 1;
            } else {
                const prevWin = sortedBets[i - 1].account.result?.playerWon || false;
                if (isWin === prevWin) {
                    currentStreak++;
                } else {
                    currentStreak = 1;
                    currentStreakType = isWin ? 'win' : 'loss';
                }
            }

            if (isWin) {
                tempWinStreak++;
                tempLossStreak = 0;
                longestWinStreak = Math.max(longestWinStreak, tempWinStreak);
            } else {
                tempLossStreak++;
                tempWinStreak = 0;
                longestLossStreak = Math.max(longestLossStreak, tempLossStreak);
            }
        }

        return {
            totalBets: filteredBets.length,
            totalWagered,
            totalWon,
            netProfit,
            winRate,
            averageBetSize: filteredBets.length > 0 ? totalWagered / filteredBets.length : 0,
            biggestWin,
            biggestLoss,
            profitByGame,
            dailyPerformance,
            streakData: {
                currentStreak,
                currentStreakType,
                longestWinStreak,
                longestLossStreak,
            },
        };
    }, [timeRange]);

    // Fetch performance data
    const fetchPerformanceData = useCallback(async () => {
        if (!connected || !publicKey || !isReady) {
            setPerformance(null);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const bets = await getPlayerBetsCached(publicKey);
            const performanceData = calculatePerformance(bets);
            setPerformance(performanceData);
        } catch (err: any) {
            console.error('Failed to fetch performance data:', err);
            setError(err.message || 'Failed to load performance data');
        } finally {
            setLoading(false);
        }
    }, [connected, publicKey, isReady, getPlayerBetsCached, calculatePerformance]);

    useEffect(() => {
        fetchPerformanceData();
    }, [fetchPerformanceData]);

    // Simple chart component for profit trend
    const ProfitChart: FC<{ data: PerformanceData['dailyPerformance'] }> = ({ data }) => {
        if (data.length === 0) {
            return (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    color: colors.gray[500],
                }}>
                    No data available
                </div>
            );
        }

        const maxProfit = Math.max(...data.map(d => d.profit));
        const minProfit = Math.min(...data.map(d => d.profit));
        const range = maxProfit - minProfit || 1;

        return (
            <div style={{ position: 'relative', height: '100%', padding: spacing[2] }}>
                <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                    {/* Zero line */}
                    <line
                        x1="0"
                        y1="50%"
                        x2="100%"
                        y2="50%"
                        stroke={colors.gray[300]}
                        strokeWidth="1"
                        strokeDasharray="2,2"
                    />

                    {/* Profit line */}
                    <polyline
                        fill="none"
                        stroke={colors.blue.primary}
                        strokeWidth="2"
                        points={data.map((d, i) => {
                            const x = (i / (data.length - 1)) * 100;
                            const y = 50 - ((d.profit - minProfit) / range - 0.5) * 80;
                            return `${x},${y}`;
                        }).join(' ')}
                    />

                    {/* Data points */}
                    {data.map((d, i) => {
                        const x = (i / (data.length - 1)) * 100;
                        const y = 50 - ((d.profit - minProfit) / range - 0.5) * 80;
                        return (
                            <circle
                                key={i}
                                cx={`${x}%`}
                                cy={`${y}%`}
                                r="3"
                                fill={d.profit >= 0 ? colors.status.success : colors.status.error}
                            />
                        );
                    })}
                </svg>
            </div>
        );
    };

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
                        Performance Metrics
                    </h2>
                    <p style={{ color: colors.gray[600] }}>Connect your wallet to view performance metrics</p>
                </div>
            </div>
        );
    }

    return (
        <div style={cardStyle} className={className}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: spacing[6]
            }}>
                <h2 style={{
                    fontSize: typography.fontSize['2xl'],
                    fontWeight: typography.fontWeight.bold,
                    color: colors.primary.black
                }}>
                    Performance Metrics
                </h2>

                {/* Time Range Selector */}
                <div style={{ display: 'flex', gap: spacing[2] }}>
                    {(['7d', '30d', '90d', 'all'] as const).map((range) => (
                        <button
                            key={range}
                            onClick={() => setTimeRange(range)}
                            style={{
                                padding: `${spacing[1]} ${spacing[3]}`,
                                background: timeRange === range ? colors.blue.primary : colors.secondary.lightGray,
                                color: timeRange === range ? colors.primary.white : colors.primary.black,
                                border: `1px solid ${timeRange === range ? colors.blue.primary : colors.secondary.darkGray}`,
                                borderRadius: borderRadius.md,
                                fontSize: typography.fontSize.sm,
                                cursor: 'pointer',
                                transition: 'all 0.25s ease-in-out',
                            }}
                            onMouseEnter={(e) => {
                                if (timeRange !== range) {
                                    e.currentTarget.style.borderColor = colors.blue.primary;
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (timeRange !== range) {
                                    e.currentTarget.style.borderColor = colors.secondary.darkGray;
                                }
                            }}
                        >
                            {range === 'all' ? 'All Time' : range.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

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
                        Loading performance data...
                    </span>
                </div>
            )}

            {error && (
                <div style={{
                    background: `${colors.status.error}20`,
                    border: `1px solid ${colors.status.error}`,
                    borderRadius: borderRadius.lg,
                    padding: spacing[4],
                    marginBottom: spacing[4],
                }}>
                    <div style={{ color: colors.status.error }}>{error}</div>
                </div>
            )}

            {!loading && !error && performance && (
                <>
                    {/* Key Metrics Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: spacing[4],
                        marginBottom: spacing[6]
                    }}>
                        <div style={metricCardStyle}>
                            <div style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.gray[600],
                                marginBottom: spacing[1]
                            }}>
                                Net Profit
                            </div>
                            <div style={{
                                fontSize: typography.fontSize['2xl'],
                                fontWeight: typography.fontWeight.bold,
                                color: performance.netProfit >= 0 ? colors.status.success : colors.status.error
                            }}>
                                {performance.netProfit >= 0 ? '+' : ''}
                                {formatTokenAmount(performance.netProfit)}
                            </div>
                        </div>

                        <div style={metricCardStyle}>
                            <div style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.gray[600],
                                marginBottom: spacing[1]
                            }}>
                                Win Rate
                            </div>
                            <div style={{
                                fontSize: typography.fontSize['2xl'],
                                fontWeight: typography.fontWeight.bold,
                                color: colors.blue.primary
                            }}>
                                {performance.winRate.toFixed(1)}%
                            </div>
                        </div>

                        <div style={metricCardStyle}>
                            <div style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.gray[600],
                                marginBottom: spacing[1]
                            }}>
                                Average Bet
                            </div>
                            <div style={{
                                fontSize: typography.fontSize['2xl'],
                                fontWeight: typography.fontWeight.bold,
                                color: colors.primary.black
                            }}>
                                {formatTokenAmount(performance.averageBetSize)}
                            </div>
                        </div>

                        <div style={metricCardStyle}>
                            <div style={{
                                fontSize: typography.fontSize.sm,
                                color: colors.gray[600],
                                marginBottom: spacing[1]
                            }}>
                                Current Streak
                            </div>
                            <div style={{
                                fontSize: typography.fontSize['2xl'],
                                fontWeight: typography.fontWeight.bold,
                                color: performance.streakData.currentStreakType === 'win' ? colors.status.success : colors.status.error
                            }}>
                                {performance.streakData.currentStreak} {performance.streakData.currentStreakType === 'win' ? 'W' : 'L'}
                            </div>
                        </div>
                    </div>

                    {/* Profit Chart */}
                    <div style={{ marginBottom: spacing[6] }}>
                        <h3 style={{
                            fontSize: typography.fontSize.lg,
                            fontWeight: typography.fontWeight.semibold,
                            color: colors.primary.black,
                            marginBottom: spacing[4]
                        }}>
                            Daily Profit Trend
                        </h3>
                        <div style={chartContainerStyle}>
                            <ProfitChart data={performance.dailyPerformance} />
                        </div>
                    </div>

                    {/* Additional Metrics */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: spacing[4]
                    }}>
                        {/* Streak Information */}
                        <div style={metricCardStyle}>
                            <h4 style={{
                                fontSize: typography.fontSize.md,
                                fontWeight: typography.fontWeight.semibold,
                                color: colors.primary.black,
                                marginBottom: spacing[3]
                            }}>
                                Streak Records
                            </h4>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: spacing[2] }}>
                                <span style={{ color: colors.gray[600] }}>Longest Win Streak:</span>
                                <span style={{
                                    fontWeight: typography.fontWeight.semibold,
                                    color: colors.status.success
                                }}>
                                    {performance.streakData.longestWinStreak}
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: colors.gray[600] }}>Longest Loss Streak:</span>
                                <span style={{
                                    fontWeight: typography.fontWeight.semibold,
                                    color: colors.status.error
                                }}>
                                    {performance.streakData.longestLossStreak}
                                </span>
                            </div>
                        </div>

                        {/* Win/Loss Records */}
                        <div style={metricCardStyle}>
                            <h4 style={{
                                fontSize: typography.fontSize.md,
                                fontWeight: typography.fontWeight.semibold,
                                color: colors.primary.black,
                                marginBottom: spacing[3]
                            }}>
                                Records
                            </h4>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: spacing[2] }}>
                                <span style={{ color: colors.gray[600] }}>Biggest Win:</span>
                                <span style={{
                                    fontWeight: typography.fontWeight.semibold,
                                    color: colors.status.success
                                }}>
                                    +{formatTokenAmount(performance.biggestWin)}
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: colors.gray[600] }}>Biggest Loss:</span>
                                <span style={{
                                    fontWeight: typography.fontWeight.semibold,
                                    color: colors.status.error
                                }}>
                                    -{formatTokenAmount(performance.biggestLoss)}
                                </span>
                            </div>
                        </div>

                        {/* Game Performance */}
                        <div style={metricCardStyle}>
                            <h4 style={{
                                fontSize: typography.fontSize.md,
                                fontWeight: typography.fontWeight.semibold,
                                color: colors.primary.black,
                                marginBottom: spacing[3]
                            }}>
                                Profit by Game
                            </h4>
                            {Object.entries(performance.profitByGame).map(([game, profit]) => (
                                <div key={game} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: spacing[1] }}>
                                    <span style={{ color: colors.gray[600] }}>{game}:</span>
                                    <span style={{
                                        fontWeight: typography.fontWeight.semibold,
                                        color: profit >= 0 ? colors.status.success : colors.status.error
                                    }}>
                                        {profit >= 0 ? '+' : ''}{formatTokenAmount(profit)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {!loading && !error && performance && performance.totalBets === 0 && (
                <div style={{ textAlign: 'center', padding: `${spacing[8]} 0` }}>
                    <div style={{
                        color: colors.gray[600],
                        marginBottom: spacing[4]
                    }}>
                        No betting data found for the selected time range
                    </div>
                    <p style={{
                        fontSize: typography.fontSize.sm,
                        color: colors.gray[500]
                    }}>
                        Start playing games to see your performance metrics
                    </p>
                </div>
            )}
        </div>
    );
};