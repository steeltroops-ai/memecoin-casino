/**
 * QuickBetButtons Component - 1x, 2x, 5x, 10x, Max buttons with rounded corners
 * Based on requirements 3.4, 2.2, 6.2, 8.4
 */

'use client';

import React from 'react';
import styled, { css } from 'styled-components';

export interface QuickBetButtonsProps {
    currentAmount: string;
    onMultiplierClick: (multiplier: number) => void;
    onMaxClick: () => void;
    disabled?: boolean;
    maxAmount?: number;
    customMultipliers?: number[];
}

// Container for quick bet buttons
const ButtonContainer = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
  width: 100%;
  flex-wrap: wrap;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    gap: ${({ theme }) => theme.spacing[1]};
  }
`;

// Individual quick bet button
const QuickBetButton = styled.button<{ $isActive?: boolean }>`
  flex: 1;
  min-width: 0;
  height: 2.5rem;
  background: ${({ $isActive, theme }) =>
        $isActive
            ? `linear-gradient(135deg, ${theme.colors.blue.primary}, ${theme.colors.blue.secondary})`
            : 'rgba(0, 0, 0, 0.3)'
    };
  color: ${({ $isActive, theme }) =>
        $isActive
            ? theme.colors.primary.white
            : theme.colors.blue.primary
    };
  border: 1px solid ${({ $isActive, theme }) =>
        $isActive
            ? theme.colors.blue.primary
            : 'rgba(0, 102, 204, 0.3)'
    };
  border-radius: ${({ theme }) => theme.borderRadius.xl}; /* Rounded corners */
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  cursor: pointer;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  user-select: none;
  outline: none;

  /* Hover effects */
  &:hover:not(:disabled) {
    background: ${({ $isActive, theme }) =>
        $isActive
            ? `linear-gradient(135deg, ${theme.colors.blue.bright}, ${theme.colors.blue.primary})`
            : `linear-gradient(135deg, ${theme.colors.blue.primary}, ${theme.colors.blue.secondary})`
    };
    color: ${({ theme }) => theme.colors.primary.white};
    border-color: ${({ theme }) => theme.colors.blue.bright};
    transform: translateY(-1px);
    box-shadow: ${({ theme }) => theme.shadows.glow};
  }

  /* Active state */
  &:active:not(:disabled) {
    transform: translateY(0);
    box-shadow: ${({ theme }) => theme.shadows.sm};
  }

  /* Focus state for accessibility */
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
  }

  /* Disabled state */
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    background: rgba(0, 0, 0, 0.2);
    border-color: rgba(255, 255, 255, 0.1);
    color: ${({ theme }) => theme.colors.secondary.lightGray};

    &:hover {
      transform: none;
      box-shadow: none;
    }
  }

  /* Responsive adjustments */
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    height: 2.25rem;
    font-size: ${({ theme }) => theme.typography.fontSize.xs};
    min-width: 3rem;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    height: 2rem;
    font-size: 11px;
    min-width: 2.5rem;
    padding: 0 ${({ theme }) => theme.spacing[1]};
  }

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    
    &:hover:not(:disabled) {
      transform: none;
    }
  }
`;

// Max button with special styling
const MaxButton = styled(QuickBetButton)`
  background: ${({ $isActive, theme }) =>
        $isActive
            ? `linear-gradient(135deg, ${theme.colors.accent.orange}, #ea580c)`
            : 'rgba(255, 102, 0, 0.1)'
    };
  color: ${({ $isActive, theme }) =>
        $isActive
            ? theme.colors.primary.white
            : theme.colors.accent.orange
    };
  border-color: ${({ $isActive, theme }) =>
        $isActive
            ? theme.colors.accent.orange
            : 'rgba(255, 102, 0, 0.3)'
    };

  &:hover:not(:disabled) {
    background: linear-gradient(135deg, ${({ theme }) => theme.colors.accent.orange}, #ea580c);
    color: ${({ theme }) => theme.colors.primary.white};
    border-color: ${({ theme }) => theme.colors.accent.orange};
    box-shadow: 0 0 20px rgba(255, 102, 0, 0.3);
  }
`;

// Button group wrapper for better organization
const ButtonGroup = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[1]};
  flex: 1;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    gap: ${({ theme }) => theme.spacing[0]};
  }
`;

// Label for the button group
const ButtonGroupLabel = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.secondary.lightGray};
  margin-bottom: ${({ theme }) => theme.spacing[1]};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-transform: uppercase;
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.wide};
`;

export const QuickBetButtons: React.FC<QuickBetButtonsProps> = ({
    currentAmount,
    onMultiplierClick,
    onMaxClick,
    disabled = false,
    maxAmount,
    customMultipliers = [1, 2, 5, 10]
}) => {
    // Parse current amount to number for calculations
    const currentAmountNum = parseFloat(currentAmount) || 0;

    // Handle multiplier click
    const handleMultiplierClick = (multiplier: number) => {
        if (disabled) return;
        onMultiplierClick(multiplier);
    };

    // Handle max click
    const handleMaxClick = () => {
        if (disabled) return;
        onMaxClick();
    };

    // Check if a multiplier would exceed max amount
    const isMultiplierDisabled = (multiplier: number) => {
        if (!maxAmount || currentAmountNum === 0) return false;
        return currentAmountNum * multiplier > maxAmount;
    };

    return (
        <div>
            <ButtonGroupLabel>Quick Bet</ButtonGroupLabel>
            <ButtonContainer>
                <ButtonGroup>
                    {customMultipliers.map((multiplier) => (
                        <QuickBetButton
                            key={multiplier}
                            onClick={() => handleMultiplierClick(multiplier)}
                            disabled={disabled || isMultiplierDisabled(multiplier)}
                            type="button"
                        >
                            {multiplier}x
                        </QuickBetButton>
                    ))}
                </ButtonGroup>

                <MaxButton
                    onClick={handleMaxClick}
                    disabled={disabled || (maxAmount !== undefined && maxAmount <= 0)}
                    type="button"
                >
                    MAX
                </MaxButton>
            </ButtonContainer>
        </div>
    );
};

export default QuickBetButtons;