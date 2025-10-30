import React from 'react';
import styled from 'styled-components';
import { formatTokenAmount, formatNumber } from '../../utils';

interface PoolStatsCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    icon?: React.ReactNode;
    variant?: 'default' | 'success' | 'error' | 'warning' | 'info';
    loading?: boolean;
}

const StatsCard = styled.div<{ variant: string }>`
  background: ${({ theme }) => theme.colors.primary.white};
  border: 1px solid ${({ theme }) => theme.colors.secondary.darkGray};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing[6]};
  box-shadow: ${({ theme }) => theme.shadows.md};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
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
    background: ${({ theme, variant }) => {
        switch (variant) {
            case 'success': return theme.colors.status.success;
            case 'error': return theme.colors.status.error;
            case 'warning': return theme.colors.status.warning;
            case 'info': return theme.colors.status.info;
            default: return theme.colors.blue.primary;
        }
    }};
  }
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const IconContainer = styled.div`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  background: ${({ theme }) => theme.colors.blue.primary}15;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.blue.primary};
  font-size: 20px;
`;

const Title = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.secondary.darkGray};
  margin: 0;
  text-transform: uppercase;
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.wide};
`;

const ValueContainer = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const Value = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.primary.black};
  line-height: ${({ theme }) => theme.typography.lineHeight.tight};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
`;

const Subtitle = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.secondary.darkGray};
  margin-top: ${({ theme }) => theme.spacing[1]};
`;

const TrendContainer = styled.div<{ isPositive: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[1]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ isPositive, theme }) =>
        isPositive ? theme.colors.status.success : theme.colors.status.error
    };
`;

const TrendIcon = styled.span<{ isPositive: boolean }>`
  font-size: 12px;
  transform: ${({ isPositive }) => isPositive ? 'rotate(0deg)' : 'rotate(180deg)'};
`;

const LoadingShimmer = styled.div`
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: ${({ theme }) => theme.borderRadius.base};
  height: 20px;
  width: 100%;

  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }
`;

export const PoolStatsCard: React.FC<PoolStatsCardProps> = ({
    title,
    value,
    subtitle,
    trend,
    icon,
    variant = 'default',
    loading = false,
}) => {
    const formatValue = (val: string | number): string => {
        if (typeof val === 'number') {
            // Format large numbers with appropriate suffixes
            if (val >= 1000000) {
                return `${(val / 1000000).toFixed(1)}M`;
            } else if (val >= 1000) {
                return `${(val / 1000).toFixed(1)}K`;
            }
            return formatNumber(val);
        }
        return val;
    };

    return (
        <StatsCard variant={variant}>
            <CardHeader>
                <Title>{title}</Title>
                {icon && <IconContainer>{icon}</IconContainer>}
            </CardHeader>

            <ValueContainer>
                {loading ? (
                    <LoadingShimmer />
                ) : (
                    <Value>{formatValue(value)}</Value>
                )}
            </ValueContainer>

            {subtitle && !loading && (
                <Subtitle>{subtitle}</Subtitle>
            )}

            {trend && !loading && (
                <TrendContainer isPositive={trend.isPositive}>
                    <TrendIcon isPositive={trend.isPositive}>▲</TrendIcon>
                    {Math.abs(trend.value).toFixed(1)}%
                </TrendContainer>
            )}
        </StatsCard>
    );
};