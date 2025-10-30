/**
 * Card Component with DJI white backgrounds and subtle shadows
 * Based on requirements 1.1, 2.3, 2.4, 8.3
 */

'use client';

import React, { forwardRef } from 'react';
import styled, { css } from 'styled-components';
import type { CardVariant } from '../../styles/theme.types';

// Card Props Interface
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'sm' | 'md' | 'lg' | 'none';
  hoverable?: boolean;
  clickable?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}

// Variant Styles
const variantStyles = {
  default: css`
    background: ${({ theme }) => theme.colors.primary.white};
    border: 1px solid ${({ theme }) => theme.colors.secondary.lightGray};
    box-shadow: ${({ theme }) => theme.shadows.md};
    color: ${({ theme }) => theme.colors.primary.black};
  `,

  elevated: css`
    background: ${({ theme }) => theme.colors.primary.white};
    border: none;
    box-shadow: ${({ theme }) => theme.shadows.lg};
    color: ${({ theme }) => theme.colors.primary.black};
  `,

  outlined: css`
    background: transparent;
    border: 1px solid ${({ theme }) => theme.colors.secondary.darkGray};
    box-shadow: none;
    color: ${({ theme }) => theme.colors.primary.white};
  `,

  glass: css`
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: ${({ theme }) => theme.shadows.md};
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    color: ${({ theme }) => theme.colors.primary.white};
  `,
};

// Padding Styles
const paddingStyles = {
  none: css`
    padding: 0;
  `,
  sm: css`
    padding: ${({ theme }) => theme.spacing[4]};
  `,
  md: css`
    padding: ${({ theme }) => theme.spacing[6]};
  `,
  lg: css`
    padding: ${({ theme }) => theme.spacing[8]};
  `,
};

// Styled Card Component
const StyledCard = styled.div<{
  $variant: CardVariant;
  $padding: 'sm' | 'md' | 'lg' | 'none';
  $hoverable: boolean;
  $clickable: boolean;
  $loading: boolean;
}>`
  /* Base styles */
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  position: relative;
  overflow: hidden;

  /* Apply variant styles */
  ${({ $variant }) => variantStyles[$variant]}

  /* Apply padding styles */
  ${({ $padding }) => paddingStyles[$padding]}

  /* Hoverable styles */
  ${({ $hoverable, $variant, theme }) =>
    $hoverable &&
    css`
      cursor: pointer;

      &:hover {
        transform: translateY(-2px);
        
        ${$variant === 'default' &&
      css`
          box-shadow: ${theme.shadows.lg};
          border-color: ${theme.colors.blue.primary};
        `}
        
        ${$variant === 'elevated' &&
      css`
          box-shadow: ${theme.shadows.xl};
        `}
        
        ${$variant === 'outlined' &&
      css`
          border-color: ${theme.colors.blue.primary};
          box-shadow: ${theme.shadows.glow};
        `}
        
        ${$variant === 'glass' &&
      css`
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(0, 170, 255, 0.3);
          box-shadow: ${theme.shadows.glow};
        `}
      }

      &:active {
        transform: translateY(-1px);
      }
    `}

  /* Clickable styles */
  ${({ $clickable }) =>
    $clickable &&
    css`
      cursor: pointer;
      user-select: none;

      &:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
        outline-offset: 2px;
      }
    `}

  /* Loading state */
  ${({ $loading }) =>
    $loading &&
    css`
      pointer-events: none;
      opacity: 0.7;
      
      &::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(255, 255, 255, 0.1),
          transparent
        );
        animation: shimmer 1.5s infinite;
      }

      @keyframes shimmer {
        0% {
          transform: translateX(-100%);
        }
        100% {
          transform: translateX(100%);
        }
      }
    `}

  /* Responsive adjustments */
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    border-radius: ${({ theme }) => theme.borderRadius.lg};
  }
`;

// Card Header Component
const CardHeader = styled.div<{ $variant: CardVariant }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  padding-bottom: ${({ theme }) => theme.spacing[4]};
  border-bottom: 1px solid;
  
  ${({ $variant, theme }) => {
    switch ($variant) {
      case 'default':
      case 'elevated':
        return css`
          border-bottom-color: ${theme.colors.secondary.lightGray};
        `;
      case 'outlined':
      case 'glass':
        return css`
          border-bottom-color: rgba(255, 255, 255, 0.1);
        `;
      default:
        return css`
          border-bottom-color: ${theme.colors.secondary.lightGray};
        `;
    }
  }}
`;

// Card Title Component
const CardTitle = styled.h3<{ $variant: CardVariant }>`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  line-height: ${({ theme }) => theme.typography.lineHeight.tight};
  
  ${({ $variant, theme }) => {
    switch ($variant) {
      case 'default':
      case 'elevated':
        return css`
          color: ${theme.colors.primary.black};
        `;
      case 'outlined':
      case 'glass':
        return css`
          color: ${theme.colors.primary.white};
        `;
      default:
        return css`
          color: ${theme.colors.primary.black};
        `;
    }
  }}
`;

// Card Content Component
const CardContent = styled.div`
  flex: 1;
`;

// Card Footer Component
const CardFooter = styled.div<{ $variant: CardVariant }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: ${({ theme }) => theme.spacing[4]};
  padding-top: ${({ theme }) => theme.spacing[4]};
  border-top: 1px solid;
  
  ${({ $variant, theme }) => {
    switch ($variant) {
      case 'default':
      case 'elevated':
        return css`
          border-top-color: ${theme.colors.secondary.lightGray};
        `;
      case 'outlined':
      case 'glass':
        return css`
          border-top-color: rgba(255, 255, 255, 0.1);
        `;
      default:
        return css`
          border-top-color: ${theme.colors.secondary.lightGray};
        `;
    }
  }}
`;

// Main Card Component
export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'md',
      hoverable = false,
      clickable = false,
      loading = false,
      children,
      onClick,
      onKeyDown,
      tabIndex,
      role,
      ...props
    },
    ref
  ) => {
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (clickable && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        onClick?.(event as any);
      }
      onKeyDown?.(event);
    };

    return (
      <StyledCard
        ref={ref}
        $variant={variant}
        $padding={padding}
        $hoverable={hoverable}
        $clickable={clickable}
        $loading={loading}
        onClick={clickable ? onClick : undefined}
        onKeyDown={clickable ? handleKeyDown : onKeyDown}
        tabIndex={clickable ? (tabIndex ?? 0) : tabIndex}
        role={clickable ? (role ?? 'button') : role}
        {...props}
      >
        {children}
      </StyledCard>
    );
  }
);

Card.displayName = 'Card';

// Export sub-components
export { CardHeader, CardTitle, CardContent, CardFooter };

export default Card;