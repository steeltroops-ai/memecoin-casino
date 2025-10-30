/**
 * Base Button Component with DJI-inspired design and Stake.com interactions
 * Implements the design system from ui-redesign-stake-dji specifications
 * Requirements: 2.1, 2.2, 6.1, 8.3
 */

'use client';

import React, { forwardRef } from 'react';
import styled, { css } from 'styled-components';
import { LoadingSpinner } from '../LoadingSpinner';
import {
  ButtonProps,
  ButtonVariant,
  ButtonSize,
  ButtonState,
  StyledButtonProps,
  IconWrapperProps,
  ContentWrapperProps
} from './Button.types';

// Re-export types for convenience
export type { ButtonProps, ButtonVariant, ButtonSize, ButtonState };

// Styled component with theme integration
const StyledButton = styled.button<StyledButtonProps>`
  /* Base styles */
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-2);
  border: none;
  border-radius: var(--border-radius-base);
  font-family: var(--font-family-primary);
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-decoration: none;
  cursor: pointer;
  transition: all var(--animation-duration-normal) var(--animation-easing-ease-in-out);
  user-select: none;
  outline: none;
  
  /* Focus styles for accessibility */
  &:focus-visible {
    outline: 2px solid var(--color-blue-bright);
    outline-offset: 2px;
  }

  /* Disabled styles */
  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
    transform: none !important;
  }

  /* Full width option */
  ${({ $fullWidth }) => $fullWidth && css`
    width: 100%;
  `}

  /* Size variants */
  ${({ $size, theme }) => {
    switch ($size) {
      case 'sm':
        return css`
          padding: ${theme.spacing[2]} ${theme.spacing[3]};
          font-size: ${theme.typography.fontSize.sm};
          min-height: 32px;
        `;
      case 'md':
        return css`
          padding: ${theme.spacing[3]} ${theme.spacing[4]};
          font-size: ${theme.typography.fontSize.base};
          min-height: 40px;
        `;
      case 'lg':
        return css`
          padding: ${theme.spacing[4]} ${theme.spacing[6]};
          font-size: ${theme.typography.fontSize.lg};
          min-height: 48px;
        `;
      case 'xl':
        return css`
          padding: ${theme.spacing[6]} ${theme.spacing[8]};
          font-size: ${theme.typography.fontSize.xl};
          min-height: 56px;
        `;
      default:
        return css`
          padding: ${theme.spacing[3]} ${theme.spacing[4]};
          font-size: ${theme.typography.fontSize.base};
          min-height: 40px;
        `;
    }
  }}

  /* Variant styles following DJI color palette */
  ${({ $variant }) => {
    switch ($variant) {
      case 'primary':
        return css`
          background: linear-gradient(135deg, var(--color-blue-primary), var(--color-blue-secondary));
          color: var(--color-primary-white);
          box-shadow: var(--shadow-md);
          
          &:hover:not(:disabled) {
            background: linear-gradient(135deg, var(--color-blue-bright), var(--color-blue-primary));
            box-shadow: var(--shadow-glow);
            transform: translateY(-1px);
          }
          
          &:active:not(:disabled) {
            transform: translateY(0);
            box-shadow: var(--shadow-sm);
          }
        `;

      case 'secondary':
        return css`
          background: var(--color-secondary-black);
          color: var(--color-blue-primary);
          border: 1px solid var(--color-blue-primary);
          
          &:hover:not(:disabled) {
            background: var(--color-blue-primary);
            color: var(--color-primary-white);
            box-shadow: var(--shadow-glow);
          }
        `;

      case 'success':
        return css`
          background: linear-gradient(135deg, var(--color-status-success), #059669);
          color: var(--color-primary-white);
          box-shadow: var(--shadow-md);
          
          &:hover:not(:disabled) {
            background: linear-gradient(135deg, #10b981, var(--color-status-success));
            transform: translateY(-1px);
          }
        `;

      case 'warning':
        return css`
          background: linear-gradient(135deg, var(--color-accent-orange), #ea580c);
          color: var(--color-primary-white);
          box-shadow: var(--shadow-md);
          
          &:hover:not(:disabled) {
            background: linear-gradient(135deg, #f97316, var(--color-accent-orange));
            transform: translateY(-1px);
          }
        `;

      case 'danger':
        return css`
          background: linear-gradient(135deg, var(--color-status-error), #dc2626);
          color: var(--color-primary-white);
          box-shadow: var(--shadow-md);
          
          &:hover:not(:disabled) {
            background: linear-gradient(135deg, #ef4444, var(--color-status-error));
            transform: translateY(-1px);
          }
        `;

      case 'ghost':
        return css`
          background: transparent;
          color: var(--color-primary-white);
          border: 1px solid var(--color-secondary-dark-gray);
          
          &:hover:not(:disabled) {
            background: var(--color-secondary-black);
            border-color: var(--color-blue-primary);
            color: var(--color-blue-bright);
          }
        `;

      case 'link':
        return css`
          background: transparent;
          color: var(--color-blue-primary);
          padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[2]};
          min-height: auto;
          
          &:hover:not(:disabled) {
            color: var(--color-blue-bright);
            text-decoration: underline;
          }
        `;

      default:
        return css`
          background: linear-gradient(135deg, var(--color-blue-primary), var(--color-blue-secondary));
          color: var(--color-primary-white);
        `;
    }
  }}

  /* State-specific styles */
  ${({ $state }) => {
    switch ($state) {
      case 'loading':
        return css`
          cursor: wait;
          pointer-events: none;
        `;
      case 'success':
        return css`
          background: var(--color-status-success) !important;
          color: var(--color-primary-white) !important;
        `;
      case 'error':
        return css`
          background: var(--color-status-error) !important;
          color: var(--color-primary-white) !important;
        `;
      default:
        return '';
    }
  }}

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    
    &:hover:not(:disabled) {
      transform: none;
    }
  }
`;

// Icon wrapper for consistent spacing
const IconWrapper = styled.span<IconWrapperProps>`
  display: inline-flex;
  align-items: center;
  
  ${({ $position }) => $position === 'left' && css`
    margin-right: calc(var(--spacing-1) * -1);
  `}
  
  ${({ $position }) => $position === 'right' && css`
    margin-left: calc(var(--spacing-1) * -1);
  `}
`;

// Content wrapper for loading state
const ContentWrapper = styled.span<ContentWrapperProps>`
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-2);
  opacity: ${({ $loading }) => $loading ? 0 : 1};
  transition: opacity var(--animation-duration-fast) ease;
`;

// Loading overlay
const LoadingOverlay = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: var(--spacing-2);
  color: inherit;
`;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'primary',
  size = 'md',
  state = 'idle',
  loading = false,
  loadingText,
  fullWidth = false,
  leftIcon,
  rightIcon,
  disabled,
  children,
  ...props
}, ref) => {
  const isLoading = loading || state === 'loading';
  const isDisabled = disabled || isLoading;

  return (
    <StyledButton
      ref={ref}
      $variant={variant}
      $size={size}
      $fullWidth={fullWidth}
      $state={state}
      disabled={isDisabled}
      {...props}
    >
      {/* Loading overlay */}
      {isLoading && (
        <LoadingOverlay>
          <LoadingSpinner size={size === 'sm' ? 'sm' : 'md'} />
          {loadingText && <span>{loadingText}</span>}
        </LoadingOverlay>
      )}

      {/* Button content */}
      <ContentWrapper $loading={isLoading}>
        {leftIcon && (
          <IconWrapper $position="left">
            {leftIcon}
          </IconWrapper>
        )}

        <span>{children}</span>

        {rightIcon && (
          <IconWrapper $position="right">
            {rightIcon}
          </IconWrapper>
        )}
      </ContentWrapper>
    </StyledButton>
  );
});

Button.displayName = 'Button';

export default Button;