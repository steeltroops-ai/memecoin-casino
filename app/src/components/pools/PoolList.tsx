import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { PublicKey } from '@solana/web3.js';
import styled from 'styled-components';
import { useOptimizedCasinoProgram } from '../../hooks/useOptimizedCasinoProgram';
import { Pool } from '../../types/memecoin_casino';
import { LoadingSpinner } from '../LoadingSpinner';
import { PoolItem } from './PoolItem';

interface PoolWithAddress {
    address: PublicKey;
    account: Pool;
}

interface PoolListProps {
    tokenMint?: PublicKey;
    onSelectPool?: (pool: PoolWithAddress) => void;
    showCreateButton?: boolean;
    onCreatePool?: () => void;
}

// Styled Components for enhanced PoolList
const ListContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing[4]};
`;

const ListHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const ListTitle = styled.h3`
    font-size: ${({ theme }) => theme.typography.fontSize.xl};
    font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
    color: ${({ theme }) => theme.colors.dark.text.primary};
    margin: 0;
`;

const CreateButton = styled.button`
    padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[6]};
    background: ${({ theme }) => theme.colors.gradients.blue};
    border: none;
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    color: ${({ theme }) => theme.colors.primary.white};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    cursor: pointer;
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

    &:hover {
        box-shadow: ${({ theme }) => theme.shadows.glowHover};
        transform: translateY(-2px);
    }
`;

const LoadingContainer = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    padding: ${({ theme }) => theme.spacing[8]};
    color: ${({ theme }) => theme.colors.dark.text.secondary};
    gap: ${({ theme }) => theme.spacing[2]};
`;

const ErrorContainer = styled.div`
    background: ${({ theme }) => theme.colors.status.error}10;
    border: 1px solid ${({ theme }) => theme.colors.status.error}30;
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    padding: ${({ theme }) => theme.spacing[4]};
    color: ${({ theme }) => theme.colors.status.error};

    button {
        margin-top: ${({ theme }) => theme.spacing[2]};
        padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[4]};
        background: ${({ theme }) => theme.colors.status.error};
        color: ${({ theme }) => theme.colors.primary.white};
        border: none;
        border-radius: ${({ theme }) => theme.borderRadius.md};
        cursor: pointer;
        transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

        &:hover {
            background: ${({ theme }) => theme.colors.status.error}dd;
        }
    }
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

const PoolGrid = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing[4]};
`;

const PoolListComponent: React.FC<PoolListProps> = ({
    tokenMint,
    onSelectPool,
    showCreateButton = true,
    onCreatePool,
}) => {
    const { getPoolsByTokenCached, isReady } = useOptimizedCasinoProgram();
    const [pools, setPools] = useState<PoolWithAddress[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchPools = useCallback(async () => {
        if (!isReady || !tokenMint) return;

        try {
            setLoading(true);
            setError(null);
            const poolData = await getPoolsByTokenCached(tokenMint);
            setPools(poolData);
        } catch (err: unknown) {
            console.error('Failed to fetch pools:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to load pools';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    }, [isReady, tokenMint, getPoolsByTokenCached]);

    useEffect(() => {
        fetchPools();
    }, [fetchPools]);

    // Auto-refresh every 15 seconds (reduced frequency due to caching)
    useEffect(() => {
        if (!tokenMint) return;

        const interval = setInterval(fetchPools, 15000);
        return () => clearInterval(interval);
    }, [fetchPools, tokenMint]);



    // Memoize sorted pools to prevent unnecessary re-renders
    const sortedPools = useMemo(() => {
        return [...pools].sort((a, b) => b.account.totalLiquidity - a.account.totalLiquidity);
    }, [pools]);

    if (loading && pools.length === 0) {
        return (
            <div className="flex justify-center items-center py-8">
                <LoadingSpinner />
                <span className="ml-2 text-gray-400">Loading pools...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
                <p className="text-red-400">Error loading pools: {error}</p>
                <button
                    onClick={fetchPools}
                    className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <ListContainer>
            <ListHeader>
                <ListTitle>
                    Available Pools {tokenMint && `(${pools.length})`}
                </ListTitle>
                {showCreateButton && (
                    <CreateButton onClick={onCreatePool}>
                        Create Pool
                    </CreateButton>
                )}
            </ListHeader>

            {!tokenMint ? (
                <EmptyState>
                    <div className="icon">🔍</div>
                    <h4>Select a token</h4>
                    <p>Choose a token to view available pools</p>
                </EmptyState>
            ) : pools.length === 0 ? (
                <EmptyState>
                    <div className="icon">🏊‍♂️</div>
                    <h4>No pools found</h4>
                    <p>No pools found for this token</p>
                    {showCreateButton && (
                        <CreateButton onClick={onCreatePool}>
                            Create First Pool
                        </CreateButton>
                    )}
                </EmptyState>
            ) : (
                <PoolGrid>
                    {sortedPools.map((pool) => (
                        <PoolItem
                            key={pool.address.toString()}
                            pool={pool.account}
                            address={pool.address}
                            onSelect={() => onSelectPool?.(pool)}
                        />
                    ))}
                </PoolGrid>
            )}
        </ListContainer>
    );
};

export const PoolList = React.memo(PoolListComponent);
PoolList.displayName = 'PoolList';