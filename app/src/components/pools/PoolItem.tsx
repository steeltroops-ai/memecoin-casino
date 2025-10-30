import React, { useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import styled from 'styled-components';
import { Pool } from '../../types/memecoin_casino';
import { formatTokenAmount } from '../../utils';

interface PoolItemProps {
    pool: Pool;
    address: PublicKey;
    onSelect: () => void;
}

// Styled Components for enhanced PoolItem
const PoolCard = styled.div`
    background: ${({ theme }) => theme.colors.primary.white};
    border: 1px solid ${({ theme }) => theme.colors.secondary.darkGray};
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    padding: ${({ theme }) => theme.spacing[6]};
    cursor: pointer;
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
    box-shadow: ${({ theme }) => theme.shadows.md};
    position: relative;
    overflow: hidden;

    &:hover {
        border-color: ${({ theme }) => theme.colors.blue.bright};
        box-shadow: ${({ theme }) => theme.shadows.glow};
        transform: translateY(-2px);
    }

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: ${({ theme }) => theme.colors.gradients.blue};
    }
`;

const PoolHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const PoolInfo = styled.div`
    h4 {
        font-size: ${({ theme }) => theme.typography.fontSize.lg};
        font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
        color: ${({ theme }) => theme.colors.primary.black};
        margin: 0 0 ${({ theme }) => theme.spacing[1]} 0;
    }

    p {
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
        color: ${({ theme }) => theme.colors.secondary.darkGray};
        font-family: ${({ theme }) => theme.typography.fontFamily.mono};
        margin: 0;
    }
`;

const HouseEdgeInfo = styled.div`
    text-align: right;

    .label {
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
        color: ${({ theme }) => theme.colors.secondary.darkGray};
        margin-bottom: ${({ theme }) => theme.spacing[1]};
    }

    .value {
        color: ${({ theme }) => theme.colors.primary.black};
        font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
        font-size: ${({ theme }) => theme.typography.fontSize.base};
    }
`;

const StatsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: ${({ theme }) => theme.spacing[4]};
    margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const StatItem = styled.div`
    .label {
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
        color: ${({ theme }) => theme.colors.secondary.darkGray};
        margin-bottom: ${({ theme }) => theme.spacing[1]};
    }

    .value {
        font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
        font-family: ${({ theme }) => theme.typography.fontFamily.mono};
        font-size: ${({ theme }) => theme.typography.fontSize.sm};

        &.liquidity {
            color: ${({ theme }) => theme.colors.primary.black};
        }

        &.available {
            color: ${({ theme }) => theme.colors.status.success};
        }

        &.volume {
            color: ${({ theme }) => theme.colors.primary.black};
        }

        &.apy {
            color: ${({ theme }) => theme.colors.blue.primary};
        }
    }
`;

const PoolFooter = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: ${({ theme }) => theme.spacing[4]};
    border-top: 1px solid ${({ theme }) => theme.colors.secondary.lightGray};
    font-size: ${({ theme }) => theme.typography.fontSize.xs};
    color: ${({ theme }) => theme.colors.secondary.darkGray};

    .bets {
        font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    }

    .profit {
        font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
        font-family: ${({ theme }) => theme.typography.fontFamily.mono};

        &.positive {
            color: ${({ theme }) => theme.colors.status.success};
        }

        &.negative {
            color: ${({ theme }) => theme.colors.status.error};
        }
    }
`;

export const PoolItem: React.FC<PoolItemProps> = React.memo(({
    pool,
    address,
    onSelect,
}) => {
    const poolStats = useMemo(() => {
        const now = Date.now() / 1000;
        const ageInSeconds = now - pool.createdAt;
        const ageInYears = ageInSeconds / (365 * 24 * 3600);

        const apy = ageInYears === 0 || pool.totalLiquidity === 0
            ? 0
            : (pool.totalProfit / ageInYears / pool.totalLiquidity) * 100;

        const availableLiquidity = pool.totalLiquidity - pool.activeBets;

        return {
            apy: apy.toFixed(1),
            availableLiquidity,
            formattedLiquidity: formatTokenAmount(pool.totalLiquidity),
            formattedAvailable: formatTokenAmount(availableLiquidity),
            formattedVolume: formatTokenAmount(pool.totalVolume),
            formattedProfit: formatTokenAmount(pool.totalProfit),
            houseEdgePercent: (pool.houseEdge / 100).toFixed(1),
            shortAddress: address.toString().slice(0, 8),
            shortAuthority: pool.authority.slice(0, 8),
        };
    }, [pool, address]);

    return (
        <PoolCard onClick={onSelect}>
            <PoolHeader>
                <PoolInfo>
                    <h4>Pool #{poolStats.shortAddress}...</h4>
                    <p>Created by {poolStats.shortAuthority}...</p>
                </PoolInfo>
                <HouseEdgeInfo>
                    <div className="label">House Edge</div>
                    <div className="value">{poolStats.houseEdgePercent}%</div>
                </HouseEdgeInfo>
            </PoolHeader>

            <StatsGrid>
                <StatItem>
                    <div className="label">Total Liquidity</div>
                    <div className="value liquidity">{poolStats.formattedLiquidity}</div>
                </StatItem>
                <StatItem>
                    <div className="label">Available</div>
                    <div className="value available">{poolStats.formattedAvailable}</div>
                </StatItem>
                <StatItem>
                    <div className="label">Volume</div>
                    <div className="value volume">{poolStats.formattedVolume}</div>
                </StatItem>
                <StatItem>
                    <div className="label">Est. APY</div>
                    <div className="value apy">{poolStats.apy}%</div>
                </StatItem>
            </StatsGrid>

            <PoolFooter>
                <span className="bets">{pool.betCount} bets placed</span>
                <span className={`profit ${pool.totalProfit >= 0 ? 'positive' : 'negative'}`}>
                    Profit: {pool.totalProfit >= 0 ? '+' : ''}{poolStats.formattedProfit}
                </span>
            </PoolFooter>
        </PoolCard>
    );
});

PoolItem.displayName = 'PoolItem';