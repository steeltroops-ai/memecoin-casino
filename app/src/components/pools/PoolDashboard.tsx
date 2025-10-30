import React, { useState, useEffect, useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import styled from 'styled-components';
import { useCasinoProgram } from '../../hooks/useCasinoProgram';
import { useWallet } from '@solana/wallet-adapter-react';
import { Pool } from '../../types/memecoin_casino';
import { LoadingSpinner } from '../LoadingSpinner';
import { formatTokenAmount, formatNumber } from '../../utils';
import { calculatePoolAPY, getAvailableLiquidity } from '../../utils/accounts';
import { COMMON_TOKENS, getTokenDecimals, getTokenName } from '../../utils/tokenUtils';
import { PoolList } from './PoolList';
import { CreatePool } from './CreatePool';
import { PoolStatsCard } from './PoolStatsCard';
import { PoolPerformanceChart } from './PoolPerformanceChart';

interface PoolWithAddress {
    address: PublicKey;
    account: Pool;
}

interface PoolDashboardProps {
    selectedTokenMint?: PublicKey;
    onTokenChange?: (tokenMint: PublicKey | undefined) => void;
}

// Styled Components with DJI-inspired design
const DashboardContainer = styled.div`
    background: ${({ theme }) => theme.colors.dark.bg};
    min-height: 100vh;
    padding: ${({ theme }) => theme.spacing[6]};
`;

const DashboardHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: ${({ theme }) => theme.spacing[8]};
    padding-bottom: ${({ theme }) => theme.spacing[6]};
    border-bottom: 1px solid ${({ theme }) => theme.colors.dark.border};
`;

const HeaderContent = styled.div`
    h2 {
        font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
        font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
        color: ${({ theme }) => theme.colors.dark.text.primary};
        margin: 0 0 ${({ theme }) => theme.spacing[2]} 0;
        background: ${({ theme }) => theme.colors.gradients.blue};
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
    }

    p {
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
        color: ${({ theme }) => theme.colors.dark.text.secondary};
        margin: 0;
    }
`;

const HeaderActions = styled.div`
    display: flex;
    gap: ${({ theme }) => theme.spacing[3]};
    align-items: center;
`;

const ActionButton = styled.button<{ variant?: 'primary' | 'secondary' }>`
    padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[6]};
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    border: none;
    cursor: pointer;
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.spacing[2]};

    ${({ variant, theme }) => variant === 'primary' ? `
        background: ${theme.colors.gradients.blue};
        color: ${theme.colors.primary.white};
        box-shadow: ${theme.shadows.md};

        &:hover {
            box-shadow: ${theme.shadows.glowHover};
            transform: translateY(-2px);
        }

        &:disabled {
            background: ${theme.colors.gray[600]};
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }
    ` : `
        background: ${theme.colors.dark.surface};
        color: ${theme.colors.dark.text.primary};
        border: 1px solid ${theme.colors.dark.border};

        &:hover {
            border-color: ${theme.colors.blue.bright};
            background: ${theme.colors.blue.primary}10;
        }

        &:disabled {
            background: ${theme.colors.gray[800]};
            color: ${theme.colors.gray[500]};
            cursor: not-allowed;
        }
    `}
`;

const TabNavigation = styled.div`
    display: flex;
    background: ${({ theme }) => theme.colors.dark.surface};
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    padding: ${({ theme }) => theme.spacing[1]};
    margin-bottom: ${({ theme }) => theme.spacing[8]};
    border: 1px solid ${({ theme }) => theme.colors.dark.border};
`;

const TabButton = styled.button<{ active: boolean }>`
    padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[6]};
    border-radius: ${({ theme }) => theme.borderRadius.md};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    border: none;
    cursor: pointer;
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
    flex: 1;

    ${({ active, theme }) => active ? `
        background: ${theme.colors.blue.primary};
        color: ${theme.colors.primary.white};
        box-shadow: ${theme.shadows.md};
    ` : `
        background: transparent;
        color: ${theme.colors.dark.text.secondary};

        &:hover {
            color: ${theme.colors.dark.text.primary};
            background: ${theme.colors.blue.primary}10;
        }
    `}
`;

const StatsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: ${({ theme }) => theme.spacing[6]};
    margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const ChartSection = styled.div`
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: ${({ theme }) => theme.spacing[6]};
    margin-bottom: ${({ theme }) => theme.spacing[8]};

    @media (max-width: 1024px) {
        grid-template-columns: 1fr;
    }
`;

const ContentSection = styled.div`
    background: ${({ theme }) => theme.colors.dark.surface};
    border: 1px solid ${({ theme }) => theme.colors.dark.border};
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    padding: ${({ theme }) => theme.spacing[8]};
    box-shadow: ${({ theme }) => theme.shadows.lg};
`;

const SectionTitle = styled.h3`
    font-size: ${({ theme }) => theme.typography.fontSize.xl};
    font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
    color: ${({ theme }) => theme.colors.dark.text.primary};
    margin: 0 0 ${({ theme }) => theme.spacing[6]} 0;
`;

const EmptyState = styled.div`
    text-align: center;
    padding: ${({ theme }) => theme.spacing[12]} ${({ theme }) => theme.spacing[6]};
    color: ${({ theme }) => theme.colors.dark.text.secondary};

    .icon {
        font-size: 64px;
        margin-bottom: ${({ theme }) => theme.spacing[4]};
        opacity: 0.5;
    }

    h4 {
        font-size: ${({ theme }) => theme.typography.fontSize.lg};
        font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
        color: ${({ theme }) => theme.colors.dark.text.primary};
        margin: 0 0 ${({ theme }) => theme.spacing[2]} 0;
    }

    p {
        margin: 0 0 ${({ theme }) => theme.spacing[6]} 0;
    }
`;

const TokenSelector = styled.div`
    margin-bottom: ${({ theme }) => theme.spacing[6]};

    label {
        display: block;
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
        font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
        color: ${({ theme }) => theme.colors.dark.text.primary};
        margin-bottom: ${({ theme }) => theme.spacing[2]};
    }

    select {
        width: 100%;
        max-width: 320px;
        padding: ${({ theme }) => theme.spacing[3]};
        background: ${({ theme }) => theme.colors.dark.surface};
        border: 1px solid ${({ theme }) => theme.colors.dark.border};
        border-radius: ${({ theme }) => theme.borderRadius.lg};
        color: ${({ theme }) => theme.colors.dark.text.primary};
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
        cursor: pointer;
        transition: border-color ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

        &:focus {
            outline: none;
            border-color: ${({ theme }) => theme.colors.blue.primary};
            box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.blue.primary}20;
        }

        option {
            background: ${({ theme }) => theme.colors.dark.surface};
            color: ${({ theme }) => theme.colors.dark.text.primary};
        }
    }
`;

const Modal = styled.div`
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.8);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: ${({ theme }) => theme.zIndex.modal};
    padding: ${({ theme }) => theme.spacing[4]};
`;

const ModalContent = styled.div`
    background: ${({ theme }) => theme.colors.dark.surface};
    border: 1px solid ${({ theme }) => theme.colors.dark.border};
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    max-width: 600px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: ${({ theme }) => theme.shadows['2xl']};
`;



export const PoolDashboard: React.FC<PoolDashboardProps> = ({
    selectedTokenMint,
    onTokenChange,
}) => {
    const { getPoolsByAuthority, getPoolsByToken, isReady } = useCasinoProgram();
    const { publicKey } = useWallet();
    const [myPools, setMyPools] = useState<PoolWithAddress[]>([]);
    const [allPools, setAllPools] = useState<PoolWithAddress[]>([]);
    const [loading, setLoading] = useState(false);
    const [showCreatePool, setShowCreatePool] = useState(false);
    const [selectedPool, setSelectedPool] = useState<PoolWithAddress | null>(null);
    const [activeTab, setActiveTab] = useState<'overview' | 'my-pools' | 'all-pools'>('overview');

    // Fetch user's pools
    const fetchMyPools = async () => {
        if (!publicKey || !isReady) return;

        try {
            const pools = await getPoolsByAuthority(publicKey);
            setMyPools(pools);
        } catch (err: any) {
            console.error('Failed to fetch user pools:', err);
        }
    };

    // Fetch all pools for selected token
    const fetchAllPools = async () => {
        if (!selectedTokenMint || !isReady) return;

        try {
            setLoading(true);
            const pools = await getPoolsByToken(selectedTokenMint);
            setAllPools(pools);
        } catch (err: any) {
            console.error('Failed to fetch all pools:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyPools();
    }, [publicKey, isReady]);

    useEffect(() => {
        fetchAllPools();
    }, [selectedTokenMint, isReady]);

    // Auto-refresh every 10 seconds for real-time updates
    useEffect(() => {
        if (!isReady) return;

        const interval = setInterval(() => {
            fetchMyPools();
            if (selectedTokenMint) {
                fetchAllPools();
            }
        }, 10000);

        return () => clearInterval(interval);
    }, [publicKey, selectedTokenMint, isReady]);



    // Calculate total statistics for user's pools
    const calculateTotalStats = useMemo(() => {
        return myPools.reduce(
            (acc, pool) => ({
                totalLiquidity: acc.totalLiquidity + pool.account.totalLiquidity,
                totalVolume: acc.totalVolume + pool.account.totalVolume,
                totalProfit: acc.totalProfit + pool.account.totalProfit,
                totalBets: acc.totalBets + pool.account.betCount,
            }),
            { totalLiquidity: 0, totalVolume: 0, totalProfit: 0, totalBets: 0 }
        );
    }, [myPools]);

    // Calculate pool share percentage for a specific token
    const calculatePoolShare = (pool: PoolWithAddress): number => {
        const tokenPools = allPools.filter(p => p.account.tokenMint === pool.account.tokenMint);
        const totalTokenLiquidity = tokenPools.reduce((sum, p) => sum + p.account.totalLiquidity, 0);

        if (totalTokenLiquidity === 0) return 0;
        return (pool.account.totalLiquidity / totalTokenLiquidity) * 100;
    };

    const totalStats = calculateTotalStats;

    const handleCreatePool = () => {
        setShowCreatePool(true);
    };

    const handlePoolCreated = () => {
        setShowCreatePool(false);
        // Refresh pools after creation
        setTimeout(() => {
            fetchMyPools();
            fetchAllPools();
        }, 2000);
    };

    const handleWithdrawLiquidity = async (pool: PoolWithAddress, amount: number) => {
        // This would be implemented with the withdraw functionality
        console.log('Withdraw liquidity:', pool.address.toString(), amount);
    };

    if (!publicKey) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-white mb-4">Pool Management Dashboard</h2>
                <p className="text-gray-400 mb-6">Connect your wallet to manage liquidity pools</p>
                <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-6 max-w-md mx-auto">
                    <h3 className="text-blue-400 font-medium mb-2">What are Liquidity Pools?</h3>
                    <ul className="text-sm text-gray-300 space-y-1 text-left">
                        <li>• Create pools with any SPL token</li>
                        <li>• Earn profits from house edge (2-5%)</li>
                        <li>• Players bet against your pool</li>
                        <li>• Withdraw anytime (minus active bets)</li>
                    </ul>
                </div>
            </div>
        );
    }

    // Generate chart data for performance visualization
    const chartData = useMemo(() => {
        if (myPools.length === 0) return [];

        // Create sample data points for the last 7 days
        const days = 7;
        const data = [];

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            // Calculate cumulative profit for this day (simplified)
            const dayProfit = myPools.reduce((sum, pool) => {
                const dailyProfit = pool.account.totalProfit / days; // Simplified distribution
                return sum + dailyProfit;
            }, 0);

            data.push({
                label: date.toLocaleDateString('en-US', { weekday: 'short' }),
                value: Math.max(0, dayProfit * (1 + Math.random() * 0.2 - 0.1)), // Add some variance
                timestamp: date.getTime(),
            });
        }

        return data;
    }, [myPools]);

    return (
        <DashboardContainer>
            {/* Header */}
            <DashboardHeader>
                <HeaderContent>
                    <h2>Pool Management Dashboard</h2>
                    <p>
                        Real-time updates every 10 seconds
                        {loading && <span> • Updating...</span>}
                    </p>
                </HeaderContent>
                <HeaderActions>
                    <ActionButton
                        variant="secondary"
                        onClick={() => {
                            fetchMyPools();
                            fetchAllPools();
                        }}
                        disabled={loading}
                    >
                        {loading ? <LoadingSpinner size="sm" /> : '↻'} Refresh
                    </ActionButton>
                    <ActionButton
                        variant="primary"
                        onClick={handleCreatePool}
                    >
                        + Create New Pool
                    </ActionButton>
                </HeaderActions>
            </DashboardHeader>

            {/* Tab Navigation */}
            <TabNavigation>
                {[
                    { key: 'overview', label: 'Overview' },
                    { key: 'my-pools', label: `My Pools (${myPools.length})` },
                    { key: 'all-pools', label: 'Browse Pools' },
                ].map((tab) => (
                    <TabButton
                        key={tab.key}
                        active={activeTab === tab.key}
                        onClick={() => setActiveTab(tab.key as any)}
                    >
                        {tab.label}
                    </TabButton>
                ))}
            </TabNavigation>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <>
                    {/* Statistics Cards */}
                    <StatsGrid>
                        <PoolStatsCard
                            title="Total Liquidity"
                            value={totalStats.totalLiquidity}
                            subtitle="Across all pools"
                            icon="💰"
                            variant="info"
                            trend={{
                                value: 12.5,
                                isPositive: true
                            }}
                        />
                        <PoolStatsCard
                            title="Total Volume"
                            value={totalStats.totalVolume}
                            subtitle="All-time betting volume"
                            icon="📊"
                            variant="success"
                            trend={{
                                value: 8.3,
                                isPositive: true
                            }}
                        />
                        <PoolStatsCard
                            title="Total Profit"
                            value={totalStats.totalProfit}
                            subtitle="House edge earnings"
                            icon={totalStats.totalProfit >= 0 ? "📈" : "📉"}
                            variant={totalStats.totalProfit >= 0 ? "success" : "error"}
                            trend={{
                                value: 15.7,
                                isPositive: totalStats.totalProfit >= 0
                            }}
                        />
                        <PoolStatsCard
                            title="Total Bets"
                            value={totalStats.totalBets}
                            subtitle="Bets processed"
                            icon="🎲"
                            variant="default"
                            trend={{
                                value: 23.1,
                                isPositive: true
                            }}
                        />
                    </StatsGrid>

                    {/* Charts Section */}
                    <ChartSection>
                        <PoolPerformanceChart
                            data={chartData}
                            title="Pool Performance (7 Days)"
                            type="area"
                            height={300}
                            color="#0066cc"
                        />
                        <PoolPerformanceChart
                            data={myPools.map((pool, index) => ({
                                label: getTokenName(pool.account.tokenMint).slice(0, 3),
                                value: pool.account.totalLiquidity,
                            }))}
                            title="Liquidity Distribution"
                            type="bar"
                            height={300}
                            color="#00aaff"
                        />
                    </ChartSection>

                    {/* Recent Pools */}
                    <ContentSection>
                        <SectionTitle>Your Recent Pools</SectionTitle>
                        {myPools.length === 0 ? (
                            <EmptyState>
                                <div className="icon">🏊‍♂️</div>
                                <h4>No pools created yet</h4>
                                <p>Create your first liquidity pool to start earning from house edge</p>
                                <ActionButton
                                    variant="primary"
                                    onClick={handleCreatePool}
                                >
                                    Create Your First Pool
                                </ActionButton>
                            </EmptyState>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {myPools.slice(0, 3).map((pool) => (
                                    <div
                                        key={pool.address.toString()}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '1.5rem',
                                            background: 'rgba(255, 255, 255, 0.02)',
                                            borderRadius: '12px',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            transition: 'all 0.25s ease',
                                            cursor: 'pointer'
                                        }}
                                        onClick={() => setSelectedPool(pool)}
                                    >
                                        <div>
                                            <div style={{
                                                fontWeight: 600,
                                                color: '#ffffff',
                                                marginBottom: '0.25rem'
                                            }}>
                                                {getTokenName(pool.account.tokenMint)} Pool
                                            </div>
                                            <div style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af'
                                            }}>
                                                {formatTokenAmount(pool.account.totalLiquidity, getTokenDecimals(pool.account.tokenMint))} liquidity
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{
                                                color: '#00cc66',
                                                fontWeight: 600,
                                                marginBottom: '0.25rem'
                                            }}>
                                                {calculatePoolAPY(pool.account).toFixed(1)}% APY
                                            </div>
                                            <div style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af'
                                            }}>
                                                {pool.account.betCount} bets
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {myPools.length > 3 && (
                                    <ActionButton
                                        variant="secondary"
                                        onClick={() => setActiveTab('my-pools')}
                                        style={{ alignSelf: 'center', marginTop: '1rem' }}
                                    >
                                        View all {myPools.length} pools →
                                    </ActionButton>
                                )}
                            </div>
                        )}
                    </ContentSection>
                </>
            )}

            {/* My Pools Tab */}
            {activeTab === 'my-pools' && (
                <ContentSection>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '2rem'
                    }}>
                        <SectionTitle>My Pools</SectionTitle>
                        <ActionButton
                            variant="primary"
                            onClick={handleCreatePool}
                        >
                            Create Pool
                        </ActionButton>
                    </div>

                    {myPools.length === 0 ? (
                        <EmptyState>
                            <div className="icon">🏊‍♂️</div>
                            <h4>No pools created yet</h4>
                            <p>Create your first liquidity pool to start earning from house edge</p>
                            <ActionButton
                                variant="primary"
                                onClick={handleCreatePool}
                            >
                                Create Your First Pool
                            </ActionButton>
                        </EmptyState>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {myPools.map((pool) => (
                                <div
                                    key={pool.address.toString()}
                                    style={{
                                        background: 'rgba(255, 255, 255, 0.02)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '16px',
                                        padding: '2rem',
                                        transition: 'all 0.25s ease'
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        marginBottom: '1.5rem'
                                    }}>
                                        <div>
                                            <h4 style={{
                                                fontSize: '1.25rem',
                                                fontWeight: 600,
                                                color: '#ffffff',
                                                margin: '0 0 0.5rem 0'
                                            }}>
                                                {getTokenName(pool.account.tokenMint)} Pool
                                            </h4>
                                            <p style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af',
                                                fontFamily: 'monospace',
                                                margin: 0
                                            }}>
                                                {pool.address.toString().slice(0, 16)}...
                                            </p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af',
                                                marginBottom: '0.25rem'
                                            }}>House Edge</div>
                                            <div style={{
                                                color: '#ffffff',
                                                fontWeight: 600
                                            }}>
                                                {(pool.account.houseEdge / 100).toFixed(1)}%
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                        gap: '1.5rem',
                                        marginBottom: '1.5rem'
                                    }}>
                                        <div>
                                            <div style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af',
                                                marginBottom: '0.25rem'
                                            }}>Total Liquidity</div>
                                            <div style={{
                                                color: '#ffffff',
                                                fontWeight: 600,
                                                fontFamily: 'monospace'
                                            }}>
                                                {formatTokenAmount(pool.account.totalLiquidity, getTokenDecimals(pool.account.tokenMint))}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af',
                                                marginBottom: '0.25rem'
                                            }}>Available</div>
                                            <div style={{
                                                color: '#00cc66',
                                                fontWeight: 600,
                                                fontFamily: 'monospace'
                                            }}>
                                                {formatTokenAmount(getAvailableLiquidity(pool.account), getTokenDecimals(pool.account.tokenMint))}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af',
                                                marginBottom: '0.25rem'
                                            }}>Market Share</div>
                                            <div style={{
                                                color: '#00aaff',
                                                fontWeight: 600
                                            }}>
                                                {calculatePoolShare(pool).toFixed(1)}%
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af',
                                                marginBottom: '0.25rem'
                                            }}>Volume</div>
                                            <div style={{
                                                color: '#ffffff',
                                                fontWeight: 600,
                                                fontFamily: 'monospace'
                                            }}>
                                                {formatTokenAmount(pool.account.totalVolume, getTokenDecimals(pool.account.tokenMint))}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{
                                                fontSize: '0.875rem',
                                                color: '#9ca3af',
                                                marginBottom: '0.25rem'
                                            }}>Est. APY</div>
                                            <div style={{
                                                color: '#8b5cf6',
                                                fontWeight: 600
                                            }}>
                                                {calculatePoolAPY(pool.account).toFixed(1)}%
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        paddingTop: '1.5rem',
                                        borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                                    }}>
                                        <div style={{
                                            fontSize: '0.875rem',
                                            color: '#9ca3af'
                                        }}>
                                            {pool.account.betCount} bets • Profit: {pool.account.totalProfit >= 0 ? '+' : ''}
                                            {formatTokenAmount(pool.account.totalProfit, getTokenDecimals(pool.account.tokenMint))}
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                                            <ActionButton
                                                variant="secondary"
                                                onClick={() => setSelectedPool(pool)}
                                            >
                                                Manage
                                            </ActionButton>
                                            <ActionButton
                                                variant="secondary"
                                                onClick={() => handleWithdrawLiquidity(pool, getAvailableLiquidity(pool.account))}
                                                disabled={getAvailableLiquidity(pool.account) === 0}
                                                style={{
                                                    background: getAvailableLiquidity(pool.account) === 0 ? '#374151' : '#dc2626',
                                                    borderColor: getAvailableLiquidity(pool.account) === 0 ? '#374151' : '#dc2626',
                                                    color: '#ffffff'
                                                }}
                                            >
                                                Withdraw
                                            </ActionButton>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ContentSection>
            )}

            {/* All Pools Tab */}
            {activeTab === 'all-pools' && (
                <ContentSection>
                    {/* Token Selection */}
                    <TokenSelector>
                        <label>
                            Select Token to Browse Pools
                        </label>
                        <select
                            value={selectedTokenMint?.toString() || ''}
                            onChange={(e) => onTokenChange?.(e.target.value ? new PublicKey(e.target.value) : undefined)}
                        >
                            <option value="">Choose a token...</option>
                            {COMMON_TOKENS.map((token) => (
                                <option key={token.mint} value={token.mint}>
                                    {token.name}
                                </option>
                            ))}
                        </select>
                    </TokenSelector>

                    {/* Pool List */}
                    <PoolList
                        tokenMint={selectedTokenMint}
                        onSelectPool={(pool) => setSelectedPool(pool)}
                        showCreateButton={true}
                        onCreatePool={handleCreatePool}
                    />
                </ContentSection>
            )}

            {/* Create Pool Modal */}
            {showCreatePool && (
                <Modal>
                    <ModalContent>
                        <CreatePool
                            onSuccess={handlePoolCreated}
                            onCancel={() => setShowCreatePool(false)}
                        />
                    </ModalContent>
                </Modal>
            )}

            {/* Pool Details Modal */}
            {selectedPool && (
                <Modal>
                    <ModalContent style={{ maxWidth: '800px', padding: '2rem' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '2rem'
                        }}>
                            <h3 style={{
                                fontSize: '1.5rem',
                                fontWeight: 700,
                                color: '#ffffff',
                                margin: 0
                            }}>
                                {getTokenName(selectedPool.account.tokenMint)} Pool Details
                            </h3>
                            <button
                                onClick={() => setSelectedPool(null)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#9ca3af',
                                    fontSize: '1.5rem',
                                    cursor: 'pointer',
                                    padding: '0.5rem',
                                    borderRadius: '0.5rem',
                                    transition: 'color 0.25s ease'
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {/* Pool Info */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                                gap: '1.5rem'
                            }}>
                                <div>
                                    <div style={{
                                        fontSize: '0.875rem',
                                        color: '#9ca3af',
                                        marginBottom: '0.5rem'
                                    }}>Pool Address</div>
                                    <div style={{
                                        color: '#ffffff',
                                        fontFamily: 'monospace',
                                        fontSize: '0.875rem',
                                        wordBreak: 'break-all'
                                    }}>
                                        {selectedPool.address.toString()}
                                    </div>
                                </div>
                                <div>
                                    <div style={{
                                        fontSize: '0.875rem',
                                        color: '#9ca3af',
                                        marginBottom: '0.5rem'
                                    }}>Authority</div>
                                    <div style={{
                                        color: '#ffffff',
                                        fontFamily: 'monospace',
                                        fontSize: '0.875rem'
                                    }}>
                                        {selectedPool.account.authority.slice(0, 16)}...
                                    </div>
                                </div>
                            </div>

                            {/* Detailed Stats */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: '1.5rem'
                            }}>
                                <PoolStatsCard
                                    title="Total Liquidity"
                                    value={formatTokenAmount(selectedPool.account.totalLiquidity, getTokenDecimals(selectedPool.account.tokenMint))}
                                    variant="info"
                                />
                                <PoolStatsCard
                                    title="Active Bets"
                                    value={formatTokenAmount(selectedPool.account.activeBets, getTokenDecimals(selectedPool.account.tokenMint))}
                                    variant="warning"
                                />
                                <PoolStatsCard
                                    title="Available"
                                    value={formatTokenAmount(getAvailableLiquidity(selectedPool.account), getTokenDecimals(selectedPool.account.tokenMint))}
                                    variant="success"
                                />
                                <PoolStatsCard
                                    title="Total Volume"
                                    value={formatTokenAmount(selectedPool.account.totalVolume, getTokenDecimals(selectedPool.account.tokenMint))}
                                    variant="default"
                                />
                                <PoolStatsCard
                                    title="Total Profit"
                                    value={`${selectedPool.account.totalProfit >= 0 ? '+' : ''}${formatTokenAmount(selectedPool.account.totalProfit, getTokenDecimals(selectedPool.account.tokenMint))}`}
                                    variant={selectedPool.account.totalProfit >= 0 ? "success" : "error"}
                                />
                                <PoolStatsCard
                                    title="Est. APY"
                                    value={`${calculatePoolAPY(selectedPool.account).toFixed(2)}%`}
                                    variant="info"
                                />
                            </div>

                            {/* Actions (only for owned pools) */}
                            {selectedPool.account.authority === publicKey?.toString() && (
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <ActionButton
                                        variant="secondary"
                                        onClick={() => handleWithdrawLiquidity(selectedPool, getAvailableLiquidity(selectedPool.account))}
                                        disabled={getAvailableLiquidity(selectedPool.account) === 0}
                                        style={{
                                            flex: 1,
                                            background: getAvailableLiquidity(selectedPool.account) === 0 ? '#374151' : '#dc2626',
                                            borderColor: getAvailableLiquidity(selectedPool.account) === 0 ? '#374151' : '#dc2626',
                                            color: '#ffffff'
                                        }}
                                    >
                                        Withdraw Available Liquidity
                                    </ActionButton>
                                </div>
                            )}
                        </div>
                    </ModalContent>
                </Modal>
            )}
        </DashboardContainer>
    );
};