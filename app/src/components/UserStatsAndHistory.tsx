'use client';

import React, { FC, useState } from 'react';
import { UserStats } from './UserStats';
import { BetHistoryRedesigned, PerformanceMetrics, TransactionDetails } from './history';
import { colors, spacing, borderRadius, typography } from '../styles/tokens';

interface UserStatsAndHistoryProps {
    className?: string;
}

type ActiveTab = 'overview' | 'history' | 'performance';

export const UserStatsAndHistory: FC<UserStatsAndHistoryProps> = ({ className = '' }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

    // Styles
    const containerStyle = {
        background: colors.secondary.lightGray,
        borderRadius: borderRadius.lg,
        padding: spacing[6],
        minHeight: '600px',
    };

    const tabsContainerStyle = {
        display: 'flex',
        gap: spacing[1],
        marginBottom: spacing[6],
        borderBottom: `1px solid ${colors.secondary.darkGray}`,
    };

    const tabButtonStyle = (isActive: boolean) => ({
        padding: `${spacing[3]} ${spacing[6]}`,
        background: isActive ? colors.primary.white : 'transparent',
        color: isActive ? colors.blue.primary : colors.gray[600],
        border: 'none',
        borderRadius: `${borderRadius.md} ${borderRadius.md} 0 0`,
        fontSize: typography.fontSize.base,
        fontWeight: isActive ? typography.fontWeight.semibold : typography.fontWeight.medium,
        cursor: 'pointer',
        transition: 'all 0.25s ease-in-out',
        borderBottom: isActive ? `2px solid ${colors.blue.primary}` : '2px solid transparent',
        marginBottom: '-1px',
    });

    const contentStyle = {
        minHeight: '500px',
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing[6] }}>
                        <UserStats />
                        <div style={{
                            background: colors.primary.white,
                            borderRadius: borderRadius.lg,
                            padding: spacing[6],
                            border: `1px solid ${colors.secondary.darkGray}`,
                        }}>
                            <h3 style={{
                                fontSize: typography.fontSize.lg,
                                fontWeight: typography.fontWeight.semibold,
                                color: colors.primary.black,
                                marginBottom: spacing[4],
                            }}>
                                Quick Stats Overview
                            </h3>
                            <p style={{
                                color: colors.gray[600],
                                fontSize: typography.fontSize.sm,
                                lineHeight: 1.6,
                            }}>
                                Welcome to your casino dashboard! Here you can view your overall performance,
                                track your betting history, and analyze your gaming patterns. Use the tabs above
                                to navigate between different views of your data.
                            </p>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: spacing[4],
                                marginTop: spacing[4],
                            }}>
                                <div style={{
                                    background: colors.secondary.lightGray,
                                    padding: spacing[4],
                                    borderRadius: borderRadius.md,
                                    textAlign: 'center',
                                }}>
                                    <div style={{
                                        fontSize: typography.fontSize.sm,
                                        color: colors.gray[600],
                                        marginBottom: spacing[1],
                                    }}>
                                        Available Features
                                    </div>
                                    <div style={{
                                        fontSize: typography.fontSize.lg,
                                        fontWeight: typography.fontWeight.semibold,
                                        color: colors.blue.primary,
                                    }}>
                                        Statistics & History
                                    </div>
                                </div>
                                <div style={{
                                    background: colors.secondary.lightGray,
                                    padding: spacing[4],
                                    borderRadius: borderRadius.md,
                                    textAlign: 'center',
                                }}>
                                    <div style={{
                                        fontSize: typography.fontSize.sm,
                                        color: colors.gray[600],
                                        marginBottom: spacing[1],
                                    }}>
                                        Real-time Updates
                                    </div>
                                    <div style={{
                                        fontSize: typography.fontSize.lg,
                                        fontWeight: typography.fontWeight.semibold,
                                        color: colors.status.success,
                                    }}>
                                        Live Data
                                    </div>
                                </div>
                                <div style={{
                                    background: colors.secondary.lightGray,
                                    padding: spacing[4],
                                    borderRadius: borderRadius.md,
                                    textAlign: 'center',
                                }}>
                                    <div style={{
                                        fontSize: typography.fontSize.sm,
                                        color: colors.gray[600],
                                        marginBottom: spacing[1],
                                    }}>
                                        Verification
                                    </div>
                                    <div style={{
                                        fontSize: typography.fontSize.lg,
                                        fontWeight: typography.fontWeight.semibold,
                                        color: colors.accent.orange,
                                    }}>
                                        Blockchain Verified
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'history':
                return <BetHistoryRedesigned />;
            case 'performance':
                return <PerformanceMetrics />;
            default:
                return null;
        }
    };

    return (
        <div style={containerStyle} className={className}>
            {/* Header */}
            <div style={{ marginBottom: spacing[6] }}>
                <h1 style={{
                    fontSize: typography.fontSize['3xl'],
                    fontWeight: typography.fontWeight.bold,
                    color: colors.primary.black,
                    marginBottom: spacing[2],
                }}>
                    User Dashboard
                </h1>
                <p style={{
                    fontSize: typography.fontSize.base,
                    color: colors.gray[600],
                }}>
                    Track your gaming performance, view detailed statistics, and analyze your betting history.
                </p>
            </div>

            {/* Tabs */}
            <div style={tabsContainerStyle}>
                <button
                    onClick={() => setActiveTab('overview')}
                    style={tabButtonStyle(activeTab === 'overview')}
                    onMouseEnter={(e) => {
                        if (activeTab !== 'overview') {
                            e.currentTarget.style.color = colors.blue.primary;
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (activeTab !== 'overview') {
                            e.currentTarget.style.color = colors.gray[600];
                        }
                    }}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    style={tabButtonStyle(activeTab === 'history')}
                    onMouseEnter={(e) => {
                        if (activeTab !== 'history') {
                            e.currentTarget.style.color = colors.blue.primary;
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (activeTab !== 'history') {
                            e.currentTarget.style.color = colors.gray[600];
                        }
                    }}
                >
                    Bet History
                </button>
                <button
                    onClick={() => setActiveTab('performance')}
                    style={tabButtonStyle(activeTab === 'performance')}
                    onMouseEnter={(e) => {
                        if (activeTab !== 'performance') {
                            e.currentTarget.style.color = colors.blue.primary;
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (activeTab !== 'performance') {
                            e.currentTarget.style.color = colors.gray[600];
                        }
                    }}
                >
                    Performance
                </button>
            </div>

            {/* Content */}
            <div style={contentStyle}>
                {renderTabContent()}
            </div>
        </div>
    );
};