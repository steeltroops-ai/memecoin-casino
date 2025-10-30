/**
 * PlaceBetButton Component - Gradient background with loading states
 * Based on requirements 3.4, 2.2, 6.2, 8.4
 */

'use client';

import React, { useState, useEffect } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { LoadingSpinner } from '../../LoadingSpinner';

export interface PlaceBetButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
    loading?: boolean;
    success?: boolean;
    error?: boolean;
    amount?: number;
    tokenSymbol?: string;
    odds?: number;
    potentialWin?: number;
    disabled?: boolean;
    size?: 'md' | 'lg' | 'xl';
    fullWidth?: boolean;
    loadingText?: string;
    successText?: string;
    errorText?: string;
    children?: React.ReactNode;
}

// Pulse animation for loading state
const pulseAnimation = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(0, 170, 255, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(0, 170, 255, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 170, 255, 0);
  }
`;

// Success animation
const successPulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(0, 204, 102, 0.7);
  }
  70% {
    box-shadow: 0 0 0 15px rgba(0, 204, 102, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 204, 102, 0);
  }
`;

// Error shake animation
const errorShake = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
  20%, 40%, 60%, 80% { transform: translateX(2px); }
`;

// Main button component
const StyledPlaceBetButton = styled.button<{
    $loading: boolean;
    $success: boolean;
    $error: boolean;
    $size: 'md' | 'lg' | 'xl';
    $fullWidth: boolean;
}>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  text-transform: uppercase;
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.wide};
  cursor: pointer;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  user-select: none;
  outline: none;
  overflow: hidden;
  width: ${({ $fullWidth }) => $fullWidth ? '100%' : 'auto'};

  /* Size variants */
  ${({ $size, theme }) => {
        switch ($size) {
            case 'md':
                return css`
          height: 3rem;
          padding: 0 ${theme.spacing[6]};
          font-size: ${theme.typography.fontSize.base};
          min-width: 8rem;
        `;
            case 'lg':
                return css`
          height: 3.5rem;
          padding: 0 ${theme.spacing[8]};
          font-size: ${theme.typography.fontSize.lg};
          min-width: 10rem;
        `;
            case 'xl':
                return css`
          height: 4rem;
          padding: 0 ${theme.spacing[10]};
          font-size: ${theme.typography.fontSize.xl};
          min-width: 12rem;
        `;
            default:
                return css`
          height: 3.5rem;
          padding: 0 ${theme.spacing[8]};
          font-size: ${theme.typography.fontSize.lg};
          min-width: 10rem;
        `;
        }
    }}

  /* Base gradient background */
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.blue.primary} 0%,
    ${({ theme }) => theme.colors.blue.secondary} 50%,
    ${({ theme }) => theme.colors.blue.bright} 100%
  );
  background-size: 200% 200%;
  color: ${({ theme }) => theme.colors.primary.white};
  box-shadow: ${({ theme }) => theme.shadows.lg};

  /* Success state */
  ${({ $success, theme }) => $success && css`
    background: linear-gradient(135deg, 
      ${theme.colors.status.success} 0%,
      #059669 50%,
      #10b981 100%
    );
    animation: ${successPulse} 0.6s ease-out;
  `}

  /* Error state */
  ${({ $error, theme }) => $error && css`
    background: linear-gradient(135deg, 
      ${theme.colors.status.error} 0%,
      #dc2626 50%,
      #ef4444 100%
    );
    animation: ${errorShake} 0.5s ease-in-out;
  `}

  /* Loading state */
  ${({ $loading }) => $loading && css`
    cursor: wait;
    animation: ${pulseAnimation} 2s infinite;
    background-position: 100% 0;
  `}

  /* Hover effects */
  &:hover:not(:disabled) {
    background-position: 0% 100%;
    transform: translateY(-2px);
    box-shadow: ${({ theme }) => theme.shadows.xl}, 
                0 0 30px rgba(0, 170, 255, 0.4);
  }

  /* Active state */
  &:active:not(:disabled) {
    transform: translateY(0);
    box-shadow: ${({ theme }) => theme.shadows.md};
  }

  /* Focus state for accessibility */
  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
  }

  /* Disabled state */
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
    background: ${({ theme }) => theme.colors.secondary.darkGray};
    box-shadow: ${({ theme }) => theme.shadows.sm};

    &:hover {
      transform: none;
      box-shadow: ${({ theme }) => theme.shadows.sm};
    }
  }

  /* Responsive adjustments */
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    ${({ $size, theme }) => {
        switch ($size) {
            case 'md':
                return css`
            height: 2.75rem;
            font-size: ${theme.typography.fontSize.sm};
            min-width: 7rem;
          `;
            case 'lg':
                return css`
            height: 3.25rem;
            font-size: ${theme.typography.fontSize.base};
            min-width: 9rem;
          `;
            case 'xl':
                return css`
            height: 3.75rem;
            font-size: ${theme.typography.fontSize.lg};
            min-width: 11rem;
          `;
            default:
                return css`
            height: 3.25rem;
            font-size: ${theme.typography.fontSize.base};
            min-width: 9rem;
          `;
        }
    }}
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    ${({ $size, theme }) => {
        switch ($size) {
            case 'md':
                return css`
            height: 2.5rem;
            font-size: ${theme.typography.fontSize.xs};
            min-width: 6rem;
            padding: 0 ${theme.spacing[4]};
          `;
            case 'lg':
                return css`
            height: 3rem;
            font-size: ${theme.typography.fontSize.sm};
            min-width: 8rem;
            padding: 0 ${theme.spacing[6]};
          `;
            case 'xl':
                return css`
            height: 3.5rem;
            font-size: ${theme.typography.fontSize.base};
            min-width: 10rem;
            padding: 0 ${theme.spacing[8]};
          `;
            default:
                return css`
            height: 3rem;
            font-size: ${theme.typography.fontSize.sm};
            min-width: 8rem;
            padding: 0 ${theme.spacing[6]};
          `;
        }
    }}
  }

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
    
    &:hover:not(:disabled) {
      transform: none;
    }
  }
`;

// Content wrapper for state transitions
const ButtonContent = styled.div<{ $visible: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  opacity: ${({ $visible }) => $visible ? 1 : 0};
  transition: opacity ${({ theme }) => theme.animations.duration.fast} ease;
`;

// Bet details display
const BetDetails = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[1]};
`;

const BetAmount = styled.span`
  font-size: 1em;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`;

const BetInfo = styled.span`
  font-size: 0.75em;
  opacity: 0.9;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-transform: none;
  letter-spacing: normal;
`;

// Loading overlay
const LoadingOverlay = styled.div<{ $visible: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  background: rgba(0, 0, 0, 0.1);
  opacity: ${({ $visible }) => $visible ? 1 : 0};
  transition: opacity ${({ theme }) => theme.animations.duration.fast} ease;
  pointer-events: ${({ $visible }) => $visible ? 'auto' : 'none'};
`;

export const PlaceBetButton: React.FC<PlaceBetButtonProps> = ({
    loading = false,
    success = false,
    error = false,
    amount,
    tokenSymbol = 'TOKEN',
    odds,
    potentialWin,
    disabled = false,
    size = 'lg',
    fullWidth = false,
    loadingText = 'Placing Bet...',
    successText = 'Bet Placed!',
    errorText = 'Bet Failed',
    children,
    onClick,
    ...props
}) => {
    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState(false);

    // Handle success state timing
    useEffect(() => {
        if (success) {
            setShowSuccess(true);
            const timer = setTimeout(() => setShowSuccess(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    // Handle error state timing
    useEffect(() => {
        if (error) {
            setShowError(true);
            const timer = setTimeout(() => setShowError(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    const isDisabled = disabled || loading;
    const showLoadingState = loading;
    const showSuccessState = showSuccess;
    const showErrorState = showError;

    // Determine button text and content
    const getButtonContent = () => {
        if (showSuccessState) {
            return successText;
        }

        if (showErrorState) {
            return errorText;
        }

        if (children) {
            return children;
        }

        if (amount && amount > 0) {
            return (
                <BetDetails>
                    <BetAmount>
                        Bet {amount.toLocaleString()} {tokenSymbol}
                    </BetAmount>
                    {odds && (
                        <BetInfo>
                            {odds.toFixed(2)}x odds
                            {potentialWin && ` • Win ${potentialWin.toLocaleString()} ${tokenSymbol}`}
                        </BetInfo>
                    )}
                </BetDetails>
            );
        }

        return 'Place Bet';
    };

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (isDisabled || showSuccessState || showErrorState) {
            e.preventDefault();
            return;
        }

        if (onClick) {
            onClick(e);
        }
    };

    return (
        <StyledPlaceBetButton
            $loading={showLoadingState}
            $success={showSuccessState}
            $error={showErrorState}
            $size={size}
            $fullWidth={fullWidth}
            disabled={isDisabled}
            onClick={handleClick}
            {...props}
        >
            {/* Main button content */}
            <ButtonContent $visible={!showLoadingState}>
                {getButtonContent()}
            </ButtonContent>

            {/* Loading overlay */}
            <LoadingOverlay $visible={showLoadingState}>
                <LoadingSpinner size="sm" />
                <span>{loadingText}</span>
            </LoadingOverlay>
        </StyledPlaceBetButton>
    );
};

export default PlaceBetButton;