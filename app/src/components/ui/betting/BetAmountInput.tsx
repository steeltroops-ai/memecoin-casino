/**
 * BetAmountInput Component - Large styling with DJI blue accents
 * Based on requirements 3.4, 2.2, 6.2, 8.4
 */

'use client';

import React, { forwardRef, useState, useCallback } from 'react';
import styled, { css } from 'styled-components';
import { Input } from '../Input';

export interface BetAmountInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange'> {
    value: string;
    onChange: (value: string) => void;
    maxAmount?: number;
    minAmount?: number;
    tokenSymbol?: string;
    balance?: number;
    error?: string;
    loading?: boolean;
    onMaxClick?: () => void;
}

// Container for the bet amount input with large styling
const BetInputContainer = styled.div`
  position: relative;
  width: 100%;
`;

// Large styled input wrapper
const StyledBetInput = styled(Input) <{ $hasError: boolean }>`
  input {
    height: 4rem; /* 64px - Large sizing */
    font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
    font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
    font-family: ${({ theme }) => theme.typography.fontFamily.mono};
    text-align: center;
    padding: 1rem 4rem 1rem 2rem;
    background: rgba(0, 0, 0, 0.4);
    border: 2px solid ${({ $hasError, theme }) =>
        $hasError ? theme.colors.status.error : 'rgba(0, 102, 204, 0.3)'};
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    color: ${({ theme }) => theme.colors.primary.white};
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

    &:focus {
      border-color: ${({ theme }) => theme.colors.blue.bright};
      box-shadow: 0 0 0 4px rgba(0, 170, 255, 0.2), 
                  0 0 20px rgba(0, 170, 255, 0.3);
      outline: none;
      background: rgba(0, 0, 0, 0.5);
    }

    &:hover:not(:focus):not(:disabled) {
      border-color: ${({ theme }) => theme.colors.blue.primary};
      background: rgba(0, 0, 0, 0.45);
    }

    &::placeholder {
      color: ${({ theme }) => theme.colors.secondary.lightGray};
      font-weight: ${({ theme }) => theme.typography.fontWeight.normal};
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      background: rgba(0, 0, 0, 0.2);
    }

    /* Remove number input arrows */
    &[type='number']::-webkit-outer-spin-button,
    &[type='number']::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }

    &[type='number'] {
      -moz-appearance: textfield;
    }
  }

  /* Responsive adjustments */
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    input {
      height: 3.5rem;
      font-size: ${({ theme }) => theme.typography.fontSize.xl};
      padding: 0.75rem 3.5rem 0.75rem 1.5rem;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    input {
      height: 3rem;
      font-size: ${({ theme }) => theme.typography.fontSize.lg};
      padding: 0.5rem 3rem 0.5rem 1rem;
    }
  }
`;

// Token symbol display
const TokenSymbol = styled.div`
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.blue.primary};
  pointer-events: none;
  z-index: 2;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    right: 0.75rem;
    font-size: ${({ theme }) => theme.typography.fontSize.base};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    right: 0.5rem;
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
  }
`;

// Max button
const MaxButton = styled.button`
  position: absolute;
  right: 4.5rem;
  top: 50%;
  transform: translateY(-50%);
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.blue.primary}, ${({ theme }) => theme.colors.blue.secondary});
  color: ${({ theme }) => theme.colors.primary.white};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: 0.25rem 0.5rem;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all ${({ theme }) => theme.animations.duration.fast} ${({ theme }) => theme.animations.easing.easeInOut};
  z-index: 2;

  &:hover:not(:disabled) {
    background: linear-gradient(135deg, ${({ theme }) => theme.colors.blue.bright}, ${({ theme }) => theme.colors.blue.primary});
    transform: translateY(-50%) scale(1.05);
  }

  &:active {
    transform: translateY(-50%) scale(0.95);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: translateY(-50%);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    right: 3.5rem;
    padding: 0.2rem 0.4rem;
    font-size: ${({ theme }) => theme.typography.fontSize.xs};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    right: 2.5rem;
    padding: 0.15rem 0.3rem;
    font-size: 10px;
  }
`;

// Balance display
const BalanceDisplay = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.secondary.lightGray};
`;

const BalanceLabel = styled.span`
  color: ${({ theme }) => theme.colors.secondary.lightGray};
`;

const BalanceValue = styled.span`
  color: ${({ theme }) => theme.colors.blue.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
`;

// Error message
const ErrorMessage = styled.div`
  margin-top: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.status.error};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`;

export const BetAmountInput = forwardRef<HTMLInputElement, BetAmountInputProps>(({
    value,
    onChange,
    maxAmount,
    minAmount = 0,
    tokenSymbol = 'TOKEN',
    balance,
    error,
    loading = false,
    onMaxClick,
    disabled,
    placeholder = '0.00',
    ...props
}, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    // Handle input change with validation
    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;

        // Allow empty string
        if (inputValue === '') {
            onChange('');
            return;
        }

        // Only allow numbers and decimal point
        const numericRegex = /^\d*\.?\d*$/;
        if (!numericRegex.test(inputValue)) {
            return;
        }

        // Prevent multiple decimal points
        const decimalCount = (inputValue.match(/\./g) || []).length;
        if (decimalCount > 1) {
            return;
        }

        // Limit decimal places to 6
        const decimalIndex = inputValue.indexOf('.');
        if (decimalIndex !== -1 && inputValue.length - decimalIndex > 7) {
            return;
        }

        onChange(inputValue);
    }, [onChange]);

    // Handle max button click
    const handleMaxClick = useCallback(() => {
        if (onMaxClick) {
            onMaxClick();
        } else if (balance !== undefined) {
            onChange(balance.toString());
        }
    }, [onMaxClick, balance, onChange]);

    const handleFocus = useCallback(() => {
        setIsFocused(true);
    }, []);

    const handleBlur = useCallback(() => {
        setIsFocused(false);
    }, []);

    const isDisabled = disabled || loading;
    const hasError = !!error;
    const showMaxButton = (balance !== undefined && balance > 0) || onMaxClick;

    return (
        <BetInputContainer>
            <StyledBetInput
                ref={ref}
                type="text"
                inputMode="decimal"
                value={value}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                disabled={isDisabled}
                placeholder={placeholder}
                $hasError={hasError}
                fullWidth
                {...props}
            />

            {/* Token Symbol */}
            <TokenSymbol>
                {tokenSymbol}
            </TokenSymbol>

            {/* Max Button */}
            {showMaxButton && (
                <MaxButton
                    type="button"
                    onClick={handleMaxClick}
                    disabled={isDisabled}
                >
                    MAX
                </MaxButton>
            )}

            {/* Balance Display */}
            {balance !== undefined && (
                <BalanceDisplay>
                    <BalanceLabel>Available Balance:</BalanceLabel>
                    <BalanceValue>
                        {balance.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 6
                        })} {tokenSymbol}
                    </BalanceValue>
                </BalanceDisplay>
            )}

            {/* Error Message */}
            {error && (
                <ErrorMessage>
                    {error}
                </ErrorMessage>
            )}
        </BetInputContainer>
    );
});

BetAmountInput.displayName = 'BetAmountInput';

export default BetAmountInput;