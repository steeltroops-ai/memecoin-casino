/**
 * GameCategory Component with icons and proper spacing
 * Based on requirements 1.2, 2.1, 6.1, 6.3
 */

'use client';

import React from 'react';
import styled from 'styled-components';
import Link from 'next/link';

interface GameCategoryProps {
    href: string;
    icon: React.ReactNode;
    label: string;
    gameType: string;
    collapsed: boolean;
    isActive: boolean;
    playerCount?: number;
    onClick?: () => void;
    className?: string;
}

const GameCategoryLink = styled(Link) <{ $collapsed: boolean; $isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme, $collapsed }) =>
        $collapsed
            ? `${theme.spacing[3]} ${theme.spacing[3]}`
            : `${theme.spacing[3]} ${theme.spacing[4]}`};
  margin: 0 ${({ theme }) => theme.spacing[2]};
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-decoration: none;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  position: relative;
  overflow: hidden;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  /* Base colors with gaming theme */
  color: ${({ $isActive, theme }) =>
        $isActive ? theme.colors.gaming.win : theme.colors.gray[300]};
  background: ${({ $isActive, theme }) =>
        $isActive
            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(0, 170, 255, 0.1))'
            : 'transparent'};
  
  /* Enhanced hover effects for gaming feel */
  &:hover {
    color: ${({ theme }) => theme.colors.gaming.win};
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(0, 170, 255, 0.05));
    transform: translateX(3px);
    
    /* Gaming-style glow effect */
    box-shadow: 
      0 0 20px rgba(16, 185, 129, 0.2),
      0 4px 12px rgba(0, 0, 0, 0.3);
  }
  
  /* Focus styles */
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.gaming.win};
    outline-offset: 2px;
  }
  
  /* Active state animation */
  &:active {
    transform: translateX(1px);
  }
  
  /* Active indicator with gaming accent */
  ${({ $isActive, theme }) => $isActive && `
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background: linear-gradient(180deg, ${theme.colors.gaming.win}, ${theme.colors.blue.bright});
      border-radius: 0 2px 2px 0;
      box-shadow: 0 0 8px rgba(16, 185, 129, 0.5);
    }
  `}
  
  /* Collapsed state adjustments */
  ${({ $collapsed }) => $collapsed && `
    justify-content: center;
    min-width: 40px;
  `}
`;

const IconWrapper = styled.span<{ $collapsed: boolean; $isActive: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  /* Icon hover animation with gaming feel */
  ${GameCategoryLink}:hover & {
    transform: scale(1.15) rotate(5deg);
  }
  
  /* Active state icon glow */
  ${({ $isActive, theme }) => $isActive && `
    filter: drop-shadow(0 0 4px ${theme.colors.gaming.win});
  `}
  
  /* Ensure icon is always visible */
  opacity: 1;
`;

const ContentWrapper = styled.div<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
  opacity: ${({ $collapsed }) => $collapsed ? 0 : 1};
  transform: ${({ $collapsed }) => $collapsed ? 'translateX(-10px)' : 'translateX(0)'};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  /* Prevent layout shift when collapsed */
  ${({ $collapsed }) => $collapsed && `
    position: absolute;
    pointer-events: none;
  `}
`;

const LabelWrapper = styled.span`
  white-space: nowrap;
  overflow: hidden;
`;

const PlayerCount = styled.span<{ $collapsed: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.normal};
  color: ${({ theme }) => theme.colors.gray[400]};
  background: rgba(255, 255, 255, 0.05);
  padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[2]};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  /* Hide in collapsed state */
  opacity: ${({ $collapsed }) => $collapsed ? 0 : 1};
  transform: ${({ $collapsed }) => $collapsed ? 'scale(0.8)' : 'scale(1)'};
  
  /* Hover effect */
  ${GameCategoryLink}:hover & {
    background: rgba(16, 185, 129, 0.1);
    border-color: rgba(16, 185, 129, 0.3);
    color: ${({ theme }) => theme.colors.gaming.win};
  }
`;

const TooltipWrapper = styled.div<{ $collapsed: boolean }>`
  position: relative;
  
  /* Enhanced tooltip for collapsed state */
  ${({ $collapsed, theme }) => $collapsed && `
    &:hover::after {
      content: attr(data-tooltip);
      position: absolute;
      left: calc(100% + ${theme.spacing[3]});
      top: 50%;
      transform: translateY(-50%);
      background: linear-gradient(135deg, ${theme.colors.gray[900]}, ${theme.colors.gray[800]});
      color: ${theme.colors.primary.white};
      padding: ${theme.spacing[3]} ${theme.spacing[4]};
      border-radius: ${theme.borderRadius.lg};
      font-size: ${theme.typography.fontSize.sm};
      font-weight: ${theme.typography.fontWeight.medium};
      white-space: nowrap;
      z-index: ${theme.zIndex.tooltip};
      box-shadow: 
        ${theme.shadows.xl},
        0 0 20px rgba(16, 185, 129, 0.2);
      border: 1px solid rgba(16, 185, 129, 0.3);
      
      /* Enhanced tooltip arrow */
      &::before {
        content: '';
        position: absolute;
        right: 100%;
        top: 50%;
        transform: translateY(-50%);
        border: 6px solid transparent;
        border-right-color: rgba(16, 185, 129, 0.3);
      }
      
      /* Inner arrow */
      &::after {
        content: '';
        position: absolute;
        right: calc(100% - 1px);
        top: 50%;
        transform: translateY(-50%);
        border: 5px solid transparent;
        border-right-color: ${theme.colors.gray[900]};
      }
    }
    
    /* Tooltip animation */
    &:hover::after {
      animation: tooltipFadeIn ${theme.animations.duration.normal} ${theme.animations.easing.easeOut};
    }
    
    @keyframes tooltipFadeIn {
      from {
        opacity: 0;
        transform: translateY(-50%) translateX(-5px);
      }
      to {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
      }
    }
  `}
`;

const GameTypeIndicator = styled.div<{ $gameType: string; $collapsed: boolean }>`
  position: absolute;
  top: 2px;
  right: 2px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  opacity: ${({ $collapsed }) => $collapsed ? 0 : 1};
  transition: opacity ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  /* Game type specific colors */
  background: ${({ $gameType, theme }) => {
        switch ($gameType) {
            case 'coinflip':
                return theme.colors.gaming.jackpot;
            case 'dice':
                return theme.colors.blue.bright;
            case 'roulette':
                return theme.colors.gaming.roulette.red;
            default:
                return theme.colors.gray[500];
        }
    }};
  
  /* Subtle glow effect */
  box-shadow: 0 0 4px currentColor;
`;

export const GameCategory: React.FC<GameCategoryProps> = ({
    href,
    icon,
    label,
    gameType,
    collapsed,
    isActive,
    playerCount,
    onClick,
    className
}) => {
    const handleClick = (e: React.MouseEvent) => {
        if (onClick) {
            onClick();
        }
    };

    const tooltipText = playerCount
        ? `${label} (${playerCount} players)`
        : label;

    return (
        <TooltipWrapper
            $collapsed={collapsed}
            data-tooltip={collapsed ? tooltipText : undefined}
            className={className}
        >
            <GameCategoryLink
                href={href}
                $collapsed={collapsed}
                $isActive={isActive}
                onClick={handleClick}
                aria-label={collapsed ? tooltipText : undefined}
                aria-current={isActive ? 'page' : undefined}
            >
                <IconWrapper $collapsed={collapsed} $isActive={isActive}>
                    {icon}
                </IconWrapper>

                <ContentWrapper $collapsed={collapsed}>
                    <LabelWrapper>{label}</LabelWrapper>
                    {playerCount !== undefined && (
                        <PlayerCount $collapsed={collapsed}>
                            {playerCount}
                        </PlayerCount>
                    )}
                </ContentWrapper>

                <GameTypeIndicator $gameType={gameType} $collapsed={collapsed} />
            </GameCategoryLink>
        </TooltipWrapper>
    );
};

export default GameCategory;