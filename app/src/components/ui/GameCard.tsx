/**
 * GameCard Component with Stake-style layout and DJI white backgrounds
 * Based on requirements 1.3, 2.3, 6.1, 9.4
 */

'use client';

import React, { forwardRef, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { GameType } from '../../types/memecoin_casino';

// GameCard Props Interface
export interface GameCardProps extends React.HTMLAttributes<HTMLDivElement> {
  game: GameType;
  title: string;
  description?: string;
  thumbnail?: string;
  isActive?: boolean;
  isLoading?: boolean;
  playerCount?: number;
  payout?: string;
  disabled?: boolean;
  onGameSelect?: (game: GameType) => void;
  children?: React.ReactNode;
}

// Loading shimmer animation
const shimmer = keyframes`
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
`;

// Pulse animation for loading state
const pulse = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
`;

// Styled GameCard Component
const StyledGameCard = styled.div<{
  $isActive: boolean;
  $isLoading: boolean;
  $disabled: boolean;
  $clickable: boolean;
}>`
  /* Base styles with DJI white background */
  background: ${({ theme }) => theme.colors.primary.white};
  border: 1px solid ${({ theme }) => theme.colors.secondary.lightGray};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  box-shadow: ${({ theme }) => theme.shadows.md};
  overflow: hidden;
  position: relative;
  cursor: ${({ $clickable, $disabled }) =>
    $disabled ? 'not-allowed' : $clickable ? 'pointer' : 'default'};
  
  /* Dimensions - Stake-style proportions */
  width: 100%;
  aspect-ratio: 16 / 9;
  min-height: 180px;
  
  /* Transition for smooth interactions */
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  /* Active state with DJI blue accent */
  ${({ $isActive, theme }) =>
    $isActive &&
    css`
      border-color: ${theme.colors.blue.primary};
      box-shadow: ${theme.shadows.glow};
      transform: translateY(-2px);
    `}
  
  /* Hover effects with scale transform and blue glow */
  ${({ $clickable, $disabled, theme }) =>
    $clickable && !$disabled &&
    css`
      &:hover {
        transform: translateY(-4px) scale(1.02);
        border-color: ${theme.colors.blue.bright};
        box-shadow: 0 0 30px rgba(0, 170, 255, 0.3), ${theme.shadows.lg};
      }

      &:active {
        transform: translateY(-2px) scale(1.01);
      }
    `}
  
  /* Disabled state */
  ${({ $disabled }) =>
    $disabled &&
    css`
      opacity: 0.6;
      filter: grayscale(0.5);
    `}
  
  /* Loading state */
  ${({ $isLoading }) =>
    $isLoading &&
    css`
      pointer-events: none;
      animation: ${pulse} 1.5s ease-in-out infinite;
      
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
          rgba(0, 170, 255, 0.1),
          transparent
        );
        animation: ${shimmer} 1.5s infinite;
      }
    `}

  /* Focus styles for accessibility */
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
  }

  /* Responsive adjustments */
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    min-height: 160px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    min-height: 140px;
  }
`;

// Thumbnail Container with overlay gradients
const ThumbnailContainer = styled.div<{ $hasImage: boolean }>`
  position: relative;
  width: 100%;
  height: 60%;
  overflow: hidden;
  background: ${({ $hasImage, theme }) =>
    $hasImage ? 'transparent' : `linear-gradient(135deg, ${theme.colors.blue.primary}, ${theme.colors.blue.secondary})`};
  
  /* Overlay gradient for better text readability */
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 50%;
    background: linear-gradient(
      to top,
      rgba(0, 0, 0, 0.7),
      rgba(0, 0, 0, 0.3),
      transparent
    );
    pointer-events: none;
  }
`;

// Thumbnail Image
const ThumbnailImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  ${StyledGameCard}:hover & {
    transform: scale(1.05);
  }
`;

// Placeholder for games without thumbnails
const ThumbnailPlaceholder = styled.div<{ $gameType: GameType }>`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: ${({ theme }) => theme.colors.primary.white};
  
  ${({ $gameType }) => {
    switch ($gameType) {
      case 'CoinFlip':
        return css`
          &::before {
            content: '🪙';
          }
        `;
      case 'DiceRoll':
        return css`
          &::before {
            content: '🎲';
          }
        `;
      case 'Roulette':
        return css`
          &::before {
            content: '🎰';
          }
        `;
      default:
        return css`
          &::before {
            content: '🎮';
          }
        `;
    }
  }}
`;

// Content Container
const ContentContainer = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.primary.white};
  color: ${({ theme }) => theme.colors.primary.black};
  z-index: 2;
`;

// Game Title
const GameTitle = styled.h3`
  margin: 0 0 ${({ theme }) => theme.spacing[2]} 0;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  line-height: ${({ theme }) => theme.typography.lineHeight.tight};
  color: ${({ theme }) => theme.colors.primary.black};
`;

// Game Description
const GameDescription = styled.p`
  margin: 0 0 ${({ theme }) => theme.spacing[3]} 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.secondary.darkGray};
  line-height: ${({ theme }) => theme.typography.lineHeight.normal};
  
  /* Truncate long descriptions */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

// Game Stats Container
const GameStats = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]};
`;

// Stat Item
const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing[1]};
`;

// Stat Label
const StatLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.secondary.darkGray};
  text-transform: uppercase;
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.wide};
`;

// Stat Value
const StatValue = styled.span<{ $highlight?: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ $highlight, theme }) =>
    $highlight ? theme.colors.blue.primary : theme.colors.primary.black};
`;

// Loading Overlay
const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  
  &::before {
    content: '';
    width: 24px;
    height: 24px;
    border: 2px solid ${({ theme }) => theme.colors.secondary.lightGray};
    border-top-color: ${({ theme }) => theme.colors.blue.primary};
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

// Main GameCard Component
export const GameCard = forwardRef<HTMLDivElement, GameCardProps>(
  (
    {
      game,
      title,
      description,
      thumbnail,
      isActive = false,
      isLoading = false,
      playerCount,
      payout,
      disabled = false,
      onGameSelect,
      children,
      onClick,
      onKeyDown,
      tabIndex,
      role,
      ...props
    },
    ref
  ) => {
    const [imageError, setImageError] = useState(false);
    const isClickable = !!onGameSelect || !!onClick;

    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
      if (disabled || isLoading) return;

      onGameSelect?.(game);
      onClick?.(event);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (isClickable && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        if (!disabled && !isLoading) {
          onGameSelect?.(game);
          onClick?.(event as any);
        }
      }
      onKeyDown?.(event);
    };

    return (
      <StyledGameCard
        ref={ref}
        $isActive={isActive}
        $isLoading={isLoading}
        $disabled={disabled}
        $clickable={isClickable}
        onClick={isClickable ? handleClick : undefined}
        onKeyDown={isClickable ? handleKeyDown : onKeyDown}
        tabIndex={isClickable ? (tabIndex ?? 0) : tabIndex}
        role={isClickable ? (role ?? 'button') : role}
        aria-label={isClickable ? `Play ${title}` : undefined}
        {...props}
      >
        {/* Thumbnail Section */}
        <ThumbnailContainer $hasImage={!!thumbnail && !imageError}>
          {thumbnail && !imageError ? (
            <ThumbnailImage
              src={thumbnail}
              alt={`${title} game thumbnail`}
              onError={() => setImageError(true)}
              loading="lazy"
            />
          ) : (
            <ThumbnailPlaceholder $gameType={game} data-testid="thumbnail-placeholder" />
          )}
        </ThumbnailContainer>

        {/* Content Section */}
        <ContentContainer>
          <GameTitle>{title}</GameTitle>

          {description && (
            <GameDescription>{description}</GameDescription>
          )}

          <GameStats>
            {payout && (
              <StatItem>
                <StatLabel>Payout</StatLabel>
                <StatValue $highlight>{payout}</StatValue>
              </StatItem>
            )}

            {playerCount !== undefined && (
              <StatItem>
                <StatLabel>Players</StatLabel>
                <StatValue>{playerCount.toLocaleString('en-US')}</StatValue>
              </StatItem>
            )}
          </GameStats>

          {children}
        </ContentContainer>

        {/* Loading Overlay */}
        {isLoading && <LoadingOverlay />}
      </StyledGameCard>
    );
  }
);

GameCard.displayName = 'GameCard';

export default GameCard;