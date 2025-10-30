'use client';

import React, { FC, useCallback } from 'react';
import { PublicKey } from '@solana/web3.js';
import { Bet } from '../../types/memecoin_casino';
import { formatTokenAmount } from '../../utils';
import { colors, spacing, borderRadius, shadows, typography } from '../../styles/tokens';

interface TransactionDetailsProps {
    bet: {
        address: PublicKey;
        account: Bet;
    };
    onClose: () => void;
}

export const TransactionDetails: FC<TransactionDetailsProps> = ({ bet, onClose }) => {
    // Styles
    const overlayStyle = {
        position: 'fixed' as const,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: spacing[4],
    };

    const modalStyle = {
        background: colors.primary.white,
        borderRadius: borderRadius.lg,
        boxShadow: shadows['2xl'],
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'auto',
        position: 'relative' as const,
    };

    const headerStyle = {
        padding: spacing[6],
        borderBottom: `1px solid ${colors.secondary.darkGray}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    };

    const contentStyle = {
        padding: spacing[6],
    };

    const sectionStyle = {
        marginBottom: spacing[6],
    };

    const labelStyle = {
        fontSize: typography.fontSize.sm,
        color: colors.gray[600],
        marginBottom: spacing[1],
        fontWeight: typography.fontWeight.medium,
    };

    const valueStyle = {
        fontSize: typography.fontSize.base,
        color: colors.primary.black,
        fontWeight: typography.fontWeight.semibold,
        wordBreak: 'break-all' as const,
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
        textDecoration: 'none',
        display: 'inline-block',
    };

    const closeButtonStyle = {
        background: 'none',
        border: 'none',
        fontSize: typography.fontSize.xl,
        color: colors.gray[500],
        cursor: 'pointer',
        padding: spacing[1],
        borderRadius: borderRadius.md,
        transition: 'color 0.25s ease-in-out',
    };

    // Format bet data for display
    const formatBetData = useCallback((betAccount: Bet) => {
        switch (betAccount.gameType) {
            case 'CoinFlip':
                if ('coinFlip' in betAccount.betData) {
                    return {
                        type: 'Coin Flip',
                        details: `Choice: ${betAccount.betData.coinFlip.choice ? 'Heads' : 'Tails'}`,
                    };
                }
                return { type: 'Coin Flip', details: 'Unknown' };
            case 'DiceRoll':
                if ('diceRoll' in betAccount.betData) {
                    const { target, isOver } = betAccount.betData.diceRoll;
                    return {
                        type: 'Dice Roll',
                        details: `${isOver ? 'Over' : 'Under'} ${target}`,
                    };
                }
                return { type: 'Dice Roll', details: 'Unknown' };
            case 'Roulette':
                if ('roulette' in betAccount.betData) {
                    const rouletteBet = betAccount.betData.roulette.betType;
                    let details = 'Unknown';
                    if ('red' in rouletteBet) details = 'Red';
                    else if ('black' in rouletteBet) details = 'Black';
                    else if ('even' in rouletteBet) details = 'Even';
                    else if ('odd' in rouletteBet) details = 'Odd';
                    else if ('number' in rouletteBet) details = `Number ${rouletteBet.number.value}`;

                    return {
                        type: 'Roulette',
                        details,
                    };
                }
                return { type: 'Roulette', details: 'Unknown' };
            default:
                return { type: 'Unknown', details: 'Unknown' };
        }
    }, []);

    // Get Solana Explorer URLs
    const getSolanaExplorerUrl = useCallback((address: string, type: 'address' | 'tx' = 'address') => {
        const baseUrl = 'https://explorer.solana.com';
        return `${baseUrl}/${type}/${address}?cluster=devnet`;
    }, []);

    const betData = formatBetData(bet.account);
    const isResolved = bet.account.result !== null;
    const isWin = bet.account.result?.playerWon || false;

    // Handle overlay click
    const handleOverlayClick = useCallback((e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }, [onClose]);

    return (
        <div style={overlayStyle} onClick={handleOverlayClick}>
            <div style={modalStyle}>
                {/* Header */}
                <div style={headerStyle}>
                    <h2 style={{
                        fontSize: typography.fontSize.xl,
                        fontWeight: typography.fontWeight.bold,
                        color: colors.primary.black,
                        margin: 0,
                    }}>
                        Transaction Details
                    </h2>
                    <button
                        onClick={onClose}
                        style={closeButtonStyle}
                        onMouseEnter={(e) => e.currentTarget.style.color = colors.primary.black}
                        onMouseLeave={(e) => e.currentTarget.style.color = colors.gray[500]}
                    >
                        ×
                    </button>
                </div>

                {/* Content */}
                <div style={contentStyle}>
                    {/* Basic Information */}
                    <div style={sectionStyle}>
                        <h3 style={{
                            fontSize: typography.fontSize.lg,
                            fontWeight: typography.fontWeight.semibold,
                            color: colors.primary.black,
                            marginBottom: spacing[4],
                        }}>
                            Basic Information
                        </h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing[4] }}>
                            <div>
                                <div style={labelStyle}>Transaction Address</div>
                                <div style={valueStyle}>{bet.address.toString()}</div>
                            </div>
                            <div>
                                <div style={labelStyle}>Date & Time</div>
                                <div style={valueStyle}>
                                    {new Date(bet.account.createdAt * 1000).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Game Information */}
                    <div style={sectionStyle}>
                        <h3 style={{
                            fontSize: typography.fontSize.lg,
                            fontWeight: typography.fontWeight.semibold,
                            color: colors.primary.black,
                            marginBottom: spacing[4],
                        }}>
                            Game Information
                        </h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing[4] }}>
                            <div>
                                <div style={labelStyle}>Game Type</div>
                                <div style={valueStyle}>{betData.type}</div>
                            </div>
                            <div>
                                <div style={labelStyle}>Bet Details</div>
                                <div style={valueStyle}>{betData.details}</div>
                            </div>
                        </div>
                    </div>

                    {/* Financial Information */}
                    <div style={sectionStyle}>
                        <h3 style={{
                            fontSize: typography.fontSize.lg,
                            fontWeight: typography.fontWeight.semibold,
                            color: colors.primary.black,
                            marginBottom: spacing[4],
                        }}>
                            Financial Information
                        </h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing[4] }}>
                            <div>
                                <div style={labelStyle}>Bet Amount</div>
                                <div style={valueStyle}>
                                    {formatTokenAmount(bet.account.amount)}
                                </div>
                            </div>
                            {isResolved && (
                                <div>
                                    <div style={labelStyle}>Payout Amount</div>
                                    <div style={{
                                        ...valueStyle,
                                        color: isWin ? colors.status.success : colors.status.error,
                                    }}>
                                        {isWin ? formatTokenAmount(bet.account.result!.payoutAmount) : '0'}
                                    </div>
                                </div>
                            )}
                        </div>

                        {isResolved && (
                            <div style={{ marginTop: spacing[4] }}>
                                <div style={labelStyle}>Net Profit/Loss</div>
                                <div style={{
                                    ...valueStyle,
                                    fontSize: typography.fontSize.lg,
                                    color: isWin ? colors.status.success : colors.status.error,
                                }}>
                                    {isWin ? '+' : '-'}
                                    {formatTokenAmount(
                                        isWin
                                            ? bet.account.result!.payoutAmount - bet.account.amount
                                            : bet.account.amount
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Technical Information */}
                    <div style={sectionStyle}>
                        <h3 style={{
                            fontSize: typography.fontSize.lg,
                            fontWeight: typography.fontWeight.semibold,
                            color: colors.primary.black,
                            marginBottom: spacing[4],
                        }}>
                            Technical Information
                        </h3>

                        <div style={{ display: 'grid', gap: spacing[3] }}>
                            <div>
                                <div style={labelStyle}>Player Address</div>
                                <div style={valueStyle}>{bet.account.player}</div>
                            </div>
                            <div>
                                <div style={labelStyle}>Pool Address</div>
                                <div style={valueStyle}>{bet.account.pool}</div>
                            </div>
                            <div>
                                <div style={labelStyle}>Committed Slot</div>
                                <div style={valueStyle}>{bet.account.committedSlot.toString()}</div>
                            </div>
                            {isResolved && bet.account.result && (
                                <>
                                    <div>
                                        <div style={labelStyle}>Random Value</div>
                                        <div style={valueStyle}>{bet.account.result.randomValue}</div>
                                    </div>
                                    <div>
                                        <div style={labelStyle}>Game Outcome</div>
                                        <div style={valueStyle}>{bet.account.result.gameOutcome}</div>
                                    </div>
                                    <div>
                                        <div style={labelStyle}>Block Hash</div>
                                        <div style={valueStyle}>{bet.account.result.blockhash}</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Status */}
                    <div style={sectionStyle}>
                        <h3 style={{
                            fontSize: typography.fontSize.lg,
                            fontWeight: typography.fontWeight.semibold,
                            color: colors.primary.black,
                            marginBottom: spacing[4],
                        }}>
                            Status
                        </h3>

                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: `${spacing[2]} ${spacing[4]}`,
                            borderRadius: borderRadius.full,
                            fontSize: typography.fontSize.sm,
                            fontWeight: typography.fontWeight.semibold,
                            background: isResolved
                                ? (isWin ? `${colors.status.success}20` : `${colors.status.error}20`)
                                : `${colors.status.warning}20`,
                            color: isResolved
                                ? (isWin ? colors.status.success : colors.status.error)
                                : colors.status.warning,
                        }}>
                            {isResolved ? (isWin ? 'Won' : 'Lost') : 'Pending'}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={{
                        display: 'flex',
                        gap: spacing[3],
                        justifyContent: 'flex-end',
                        paddingTop: spacing[4],
                        borderTop: `1px solid ${colors.secondary.darkGray}`,
                    }}>
                        <a
                            href={getSolanaExplorerUrl(bet.address.toString())}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={buttonStyle}
                            onMouseEnter={(e) => e.currentTarget.style.background = colors.blue.secondary}
                            onMouseLeave={(e) => e.currentTarget.style.background = colors.blue.primary}
                        >
                            View on Explorer
                        </a>

                        <a
                            href={getSolanaExplorerUrl(bet.account.player)}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                ...buttonStyle,
                                background: colors.secondary.darkGray,
                                color: colors.primary.black,
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = colors.gray[600]}
                            onMouseLeave={(e) => e.currentTarget.style.background = colors.secondary.darkGray}
                        >
                            View Player
                        </a>

                        <a
                            href={getSolanaExplorerUrl(bet.account.pool)}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                ...buttonStyle,
                                background: colors.secondary.darkGray,
                                color: colors.primary.black,
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = colors.gray[600]}
                            onMouseLeave={(e) => e.currentTarget.style.background = colors.secondary.darkGray}
                        >
                            View Pool
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};