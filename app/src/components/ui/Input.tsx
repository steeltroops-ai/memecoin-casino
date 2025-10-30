/**
 * Input Component with dark theme styling and validation states
 * Based on requirements 1.1, 2.3, 2.4, 8.3
 */

'use client';

import React, { forwardRef, useState } from 'react';
import styled, { css } from 'styled-components';
import type { InputVariant, InputSize } from '../../styles/theme.types';

// Input Props Interface
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: InputVariant;
  size?: InputSize;
  fullWidth?: boolean;
  label?: string;
  helperText?: string;
  errorMessage?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
}

// Variant Styles
const variantStyles = {
  default: css`
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: ${({ theme }) => theme.colors.primary.white};

    &:focus {
      border-color: ${({ theme }) => theme.colors.blue.primary};
      box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.1);
      outline: none;
    }

    &:hover:not(:focus):not(:disabled) {
      border-color: ${({ theme }) => theme.colors.blue.light};
    }

    &::placeholder {
      color: ${({ theme }) => theme.colors.secondary.lightGray};
    }
  `,

  error: css`
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid ${({ theme }) => theme.colors.status.error};
    color: ${({ theme }) => theme.colors.primary.white};

    &:focus {
      border-color: ${({ theme }) => theme.colors.status.error};
      box-shadow: 0 0 0 3px rgba(255, 51, 102, 0.1);
      outline: none;
    }

    &::placeholder {
      color: ${({ theme }) => theme.colors.secondary.lightGray};
    }
  `,

  success: css`
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid ${({ theme }) => theme.colors.status.success};
    color: ${({ theme }) => theme.colors.primary.white};

    &:focus {
      border-color: ${({ theme }) => theme.colors.status.success};
      box-shadow: 0 0 0 3px rgba(0, 204, 102, 0.1);
      outline: none;
    }

    &::placeholder {
      color: ${({ theme }) => theme.colors.secondary.lightGray};
    }
  `,

  warning: css`
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid ${({ theme }) => theme.colors.status.warning};
    color: ${({ theme }) => theme.colors.primary.white};

    &:focus {
      border-color: ${({ theme }) => theme.colors.status.warning};
      box-shadow: 0 0 0 3px rgba(255, 170, 0, 0.1);
      outline: none;
    }

    &::placeholder {
      color: ${({ theme }) => theme.colors.secondary.lightGray};
    }
  `,
};

// Size Styles
const sizeStyles = {
  sm: css`
    height: 2rem;
    padding: 0.5rem 0.75rem;
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    border-radius: ${({ theme }) => theme.borderRadius.md};
  `,

  md: css`
    height: 2.5rem;
    padding: 0.75rem 1rem;
    font-size: ${({ theme }) => theme.typography.fontSize.base};
    border-radius: ${({ theme }) => theme.borderRadius.lg};
  `,

  lg: css`
    height: 3rem;
    padding: 1rem 1.25rem;
    font-size: ${({ theme }) => theme.typography.fontSize.lg};
    border-radius: ${({ theme }) => theme.borderRadius.lg};
  `,
};

// Container Styles
const InputContainer = styled.div<{ $fullWidth: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};
`;

// Label Styles
const Label = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.primary.white};
  line-height: ${({ theme }) => theme.typography.lineHeight.tight};
`;

// Input Wrapper for Icons
const InputWrapper = styled.div<{ $hasLeftIcon: boolean; $hasRightIcon: boolean }>`
  position: relative;
  display: flex;
  align-items: center;

  ${({ $hasLeftIcon, theme }) =>
    $hasLeftIcon &&
    css`
      input {
        padding-left: calc(${theme.spacing[10]} + ${theme.spacing[2]});
      }
    `}

  ${({ $hasRightIcon, theme }) =>
    $hasRightIcon &&
    css`
      input {
        padding-right: calc(${theme.spacing[10]} + ${theme.spacing[2]});
      }
    `}
`;

// Styled Input
const StyledInput = styled.input<{
  $variant: InputVariant;
  $size: InputSize;
  $fullWidth: boolean;
  $loading: boolean;
}>`
  /* Reset and base styles */
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.normal};
  line-height: ${({ theme }) => theme.typography.lineHeight.normal};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};

  /* Apply variant styles */
  ${({ $variant }) => variantStyles[$variant]}

  /* Apply size styles */
  ${({ $size }) => sizeStyles[$size]}

  /* Loading state */
  ${({ $loading }) =>
    $loading &&
    css`
      cursor: not-allowed;
      opacity: 0.7;
    `}

  /* Disabled state */
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
    background: ${({ theme }) => theme.colors.secondary.darkGray};
    border-color: ${({ theme }) => theme.colors.secondary.darkGray};
  }

  /* Autofill styles */
  &:-webkit-autofill,
  &:-webkit-autofill:hover,
  &:-webkit-autofill:focus {
    -webkit-box-shadow: 0 0 0 1000px rgba(0, 0, 0, 0.3) inset;
    -webkit-text-fill-color: ${({ theme }) => theme.colors.primary.white};
    transition: background-color 5000s ease-in-out 0s;
  }

  /* Number input arrows removal */
  &[type='number']::-webkit-outer-spin-button,
  &[type='number']::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  &[type='number'] {
    -moz-appearance: textfield;
  }

  /* Responsive adjustments */
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    min-height: 44px; /* Minimum touch target size */
  }
`;

// Icon Styles
const IconWrapper = styled.div<{ $position: 'left' | 'right'; $loading?: boolean }>`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.spacing[6]};
  height: ${({ theme }) => theme.spacing[6]};
  color: ${({ theme }) => theme.colors.secondary.lightGray};
  pointer-events: none;
  z-index: 1;

  ${({ $position, theme }) =>
    $position === 'left' &&
    css`
      left: ${theme.spacing[3]};
    `}

  ${({ $position, theme }) =>
    $position === 'right' &&
    css`
      right: ${theme.spacing[3]};
    `}

  ${({ $loading }) =>
    $loading &&
    css`
      animation: spin 1s linear infinite;

      @keyframes spin {
        0% {
          transform: translateY(-50%) rotate(0deg);
        }
        100% {
          transform: translateY(-50%) rotate(360deg);
        }
      }
    `}
`;

// Helper Text Styles
const HelperText = styled.div<{ $variant: InputVariant }>`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  line-height: ${({ theme }) => theme.typography.lineHeight.normal};

  ${({ $variant, theme }) => {
    switch ($variant) {
      case 'error':
        return css`
          color: ${theme.colors.status.error};
        `;
      case 'success':
        return css`
          color: ${theme.colors.status.success};
        `;
      case 'warning':
        return css`
          color: ${theme.colors.status.warning};
        `;
      default:
        return css`
          color: ${theme.colors.secondary.lightGray};
        `;
    }
  }}
`;

// Loading Spinner for Input
const LoadingSpinner = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <circle
      cx="8"
      cy="8"
      r="6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="31.416"
      strokeDashoffset="31.416"
    />
  </svg>
);

// Input Component
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = 'default',
      size = 'md',
      fullWidth = false,
      label,
      helperText,
      errorMessage,
      leftIcon,
      rightIcon,
      loading = false,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const [inputId] = useState(() => id || `input-${Math.random().toString(36).substr(2, 9)}`);
    const isDisabled = disabled || loading;
    const currentVariant = errorMessage ? 'error' : variant;
    const displayHelperText = errorMessage || helperText;

    return (
      <InputContainer $fullWidth={fullWidth}>
        {label && <Label htmlFor={inputId}>{label}</Label>}

        <InputWrapper $hasLeftIcon={!!leftIcon} $hasRightIcon={!!(rightIcon || loading)}>
          {leftIcon && (
            <IconWrapper $position="left">
              {leftIcon}
            </IconWrapper>
          )}

          <StyledInput
            ref={ref}
            id={inputId}
            $variant={currentVariant}
            $size={size}
            $fullWidth={fullWidth}
            $loading={loading}
            disabled={isDisabled}
            {...props}
          />

          {loading && (
            <IconWrapper $position="right" $loading>
              <LoadingSpinner />
            </IconWrapper>
          )}

          {!loading && rightIcon && (
            <IconWrapper $position="right">
              {rightIcon}
            </IconWrapper>
          )}
        </InputWrapper>

        {displayHelperText && (
          <HelperText $variant={currentVariant}>
            {displayHelperText}
          </HelperText>
        )}
      </InputContainer>
    );
  }
);

Input.displayName = 'Input';

export default Input;