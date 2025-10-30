import React, { useMemo } from 'react';
import styled from 'styled-components';

interface ChartDataPoint {
    label: string;
    value: number;
    timestamp?: number;
}

interface PoolPerformanceChartProps {
    data: ChartDataPoint[];
    title: string;
    type?: 'line' | 'bar' | 'area';
    height?: number;
    showGrid?: boolean;
    showLabels?: boolean;
    color?: string;
    loading?: boolean;
}

const ChartContainer = styled.div<{ height: number }>`
  background: ${({ theme }) => theme.colors.primary.white};
  border: 1px solid ${({ theme }) => theme.colors.secondary.darkGray};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing[6]};
  box-shadow: ${({ theme }) => theme.shadows.md};
  height: ${({ height }) => height}px;
  position: relative;
`;

const ChartTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.primary.black};
  margin: 0 0 ${({ theme }) => theme.spacing[4]} 0;
`;

const ChartWrapper = styled.div`
  position: relative;
  height: calc(100% - 60px);
  width: 100%;
`;

const SVGChart = styled.svg`
  width: 100%;
  height: 100%;
  overflow: visible;
`;

const GridLine = styled.line`
  stroke: ${({ theme }) => theme.colors.secondary.lightGray};
  stroke-width: 1;
  stroke-dasharray: 2,2;
`;

const ChartPath = styled.path<{ color: string }>`
  fill: none;
  stroke: ${({ color }) => color};
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
`;

const ChartArea = styled.path<{ color: string }>`
  fill: url(#gradient);
  opacity: 0.2;
`;

const ChartBar = styled.rect<{ color: string }>`
  fill: ${({ color }) => color};
  rx: 2;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.8;
  }
`;

const ChartDot = styled.circle<{ color: string }>`
  fill: ${({ color }) => color};
  stroke: ${({ theme }) => theme.colors.primary.white};
  stroke-width: 2;
  transition: r 0.2s ease;

  &:hover {
    r: 6;
  }
`;

const AxisLabel = styled.text`
  font-size: 12px;
  fill: ${({ theme }) => theme.colors.secondary.darkGray};
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: ${({ theme }) => theme.colors.secondary.darkGray};
`;

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid ${({ theme }) => theme.colors.secondary.lightGray};
  border-top: 3px solid ${({ theme }) => theme.colors.blue.primary};
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const NoDataContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: ${({ theme }) => theme.colors.secondary.darkGray};
  text-align: center;
`;

const NoDataIcon = styled.div`
  font-size: 48px;
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  opacity: 0.5;
`;

export const PoolPerformanceChart: React.FC<PoolPerformanceChartProps> = ({
    data,
    title,
    type = 'line',
    height = 300,
    showGrid = true,
    showLabels = true,
    color,
    loading = false,
}) => {
    const chartColor = color || '#0066cc';

    const { normalizedData, maxValue, minValue, xScale, yScale } = useMemo(() => {
        if (!data || data.length === 0) {
            return { normalizedData: [], maxValue: 0, minValue: 0, xScale: 0, yScale: 0 };
        }

        const values = data.map(d => d.value);
        const max = Math.max(...values);
        const min = Math.min(...values);
        const range = max - min || 1;

        // Chart dimensions (accounting for padding)
        const chartWidth = 100; // percentage
        const chartHeight = 80; // percentage
        const padding = { top: 10, right: 10, bottom: 20, left: 10 };

        const xStep = (chartWidth - padding.left - padding.right) / (data.length - 1 || 1);
        const yStep = (chartHeight - padding.top - padding.bottom) / range;

        const normalized = data.map((point, index) => ({
            ...point,
            x: padding.left + (index * xStep),
            y: padding.top + ((max - point.value) * yStep),
        }));

        return {
            normalizedData: normalized,
            maxValue: max,
            minValue: min,
            xScale: xStep,
            yScale: yStep,
        };
    }, [data]);

    const generatePath = (points: typeof normalizedData): string => {
        if (points.length === 0) return '';

        const pathCommands = points.map((point, index) => {
            const command = index === 0 ? 'M' : 'L';
            return `${command} ${point.x} ${point.y}`;
        });

        return pathCommands.join(' ');
    };

    const generateAreaPath = (points: typeof normalizedData): string => {
        if (points.length === 0) return '';

        const linePath = generatePath(points);
        const lastPoint = points[points.length - 1];
        const firstPoint = points[0];

        return `${linePath} L ${lastPoint.x} 90 L ${firstPoint.x} 90 Z`;
    };

    const renderGridLines = () => {
        if (!showGrid) return null;

        const horizontalLines = [];
        const verticalLines = [];

        // Horizontal grid lines
        for (let i = 0; i <= 4; i++) {
            const y = 10 + (i * 20);
            horizontalLines.push(
                <GridLine key={`h-${i}`} x1="10%" y1={`${y}%`} x2="90%" y2={`${y}%`} />
            );
        }

        // Vertical grid lines
        for (let i = 0; i <= 4; i++) {
            const x = 10 + (i * 20);
            verticalLines.push(
                <GridLine key={`v-${i}`} x1={`${x}%`} y1="10%" x2={`${x}%`} y2="90%" />
            );
        }

        return [...horizontalLines, ...verticalLines];
    };

    const renderChart = () => {
        if (loading) {
            return (
                <LoadingContainer>
                    <LoadingSpinner />
                </LoadingContainer>
            );
        }

        if (!data || data.length === 0) {
            return (
                <NoDataContainer>
                    <NoDataIcon>📊</NoDataIcon>
                    <div>No data available</div>
                </NoDataContainer>
            );
        }

        return (
            <SVGChart viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={chartColor} stopOpacity="0.3" />
                        <stop offset="100%" stopColor={chartColor} stopOpacity="0.05" />
                    </linearGradient>
                </defs>

                {renderGridLines()}

                {type === 'area' && (
                    <ChartArea
                        d={generateAreaPath(normalizedData)}
                        color={chartColor}
                    />
                )}

                {(type === 'line' || type === 'area') && (
                    <>
                        <ChartPath
                            d={generatePath(normalizedData)}
                            color={chartColor}
                        />
                        {normalizedData.map((point, index) => (
                            <ChartDot
                                key={index}
                                cx={`${point.x}%`}
                                cy={`${point.y}%`}
                                r="3"
                                color={chartColor}
                            />
                        ))}
                    </>
                )}

                {type === 'bar' && normalizedData.map((point, index) => {
                    const barWidth = 80 / normalizedData.length * 0.8;
                    const barHeight = 90 - point.y;

                    return (
                        <ChartBar
                            key={index}
                            x={`${point.x - barWidth / 2}%`}
                            y={`${point.y}%`}
                            width={`${barWidth}%`}
                            height={`${barHeight}%`}
                            color={chartColor}
                        />
                    );
                })}

                {showLabels && (
                    <>
                        {/* Y-axis labels */}
                        <AxisLabel x="5%" y="15%" textAnchor="middle">
                            {maxValue.toFixed(0)}
                        </AxisLabel>
                        <AxisLabel x="5%" y="55%" textAnchor="middle">
                            {((maxValue + minValue) / 2).toFixed(0)}
                        </AxisLabel>
                        <AxisLabel x="5%" y="95%" textAnchor="middle">
                            {minValue.toFixed(0)}
                        </AxisLabel>

                        {/* X-axis labels */}
                        {normalizedData.length <= 6 && normalizedData.map((point, index) => (
                            <AxisLabel
                                key={index}
                                x={`${point.x}%`}
                                y="98%"
                                textAnchor="middle"
                                fontSize="10"
                            >
                                {point.label}
                            </AxisLabel>
                        ))}
                    </>
                )}
            </SVGChart>
        );
    };

    return (
        <ChartContainer height={height}>
            <ChartTitle>{title}</ChartTitle>
            <ChartWrapper>
                {renderChart()}
            </ChartWrapper>
        </ChartContainer>
    );
};