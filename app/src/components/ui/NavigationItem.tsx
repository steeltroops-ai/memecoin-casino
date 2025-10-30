/**
 * NavigationItem Component with active states and Stake-style hover effects
 * Based on requirements 1.2, 2.1, 6.1, 6.3
 */

'use client';

import React from 'react';
import styled from 'styled-components';
import Link from 'next/link';

interface NavigationItemProps {
    href: string;
    icon: React.ReactNode;
    label: string;
    collapsed: boolean;
    isActive: boolean;
    onClick?: () => void;
    className?: string;
}

const NavigationLink = styled(Link) <{ $collapsed: boolean; $isActive: boolean }>`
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
  
  /* Base colors */
  color: ${({ $isActive, theme }) =>
        $isActive ? theme.colors.blue.bright : theme.colors.gray[300]};
  background: ${({ $isActive, theme }) =>
        $isActive ? 'rgba(0, 170, 255, 0.15)' : 'transparent'};
  
  /* Hover effects */
  &:hover {
    color: ${({ theme }) => theme.colors.blue.bright};
    background: rgba(0, 170, 255, 0.1);
    transform: translateX(2px);
    
    /* Subtle glow effect */
    box-shadow: 0 0 20px rgba(0, 170, 255, 0.1);
  }
  
  /* Focus styles */
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
  }
  
  /* Active state animation */
  &:active {
    transform: translateX(1px);
  }
  
  /* Active indicator */
  ${({ $isActive, theme }) => $isActive && `
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background: linear-gradient(180deg, ${theme.colors.blue.primary}, ${theme.colors.blue.bright});
      border-radius: 0 2px 2px 0;
    }
  `}
  
  /* Collapsed state adjustments */
  ${({ $collapsed }) => $collapsed && `
    justify-content: center;
    min-width: 40px;
  `}
`;

const IconWrapper = styled.span<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  transition: transform ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  /* Icon hover animation */
  ${NavigationLink}:hover & {
    transform: scale(1.1);
  }
  
  /* Ensure icon is always visible */
  opacity: 1;
`;

const LabelWrapper = styled.span<{ $collapsed: boolean }>`
  opacity: ${({ $collapsed }) => $collapsed ? 0 : 1};
  transform: ${({ $collapsed }) => $collapsed ? 'translateX(-10px)' : 'translateX(0)'};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  white-space: nowrap;
  overflow: hidden;
  
  /* Prevent layout shift when collapsed */
  ${({ $collapsed }) => $collapsed && `
    position: absolute;
    pointer-events: none;
  `}
`;

const TooltipWrapper = styled.div<{ $collapsed: boolean }>`
  position: relative;
  
  /* Tooltip for collapsed state */
  ${({ $collapsed, theme }) => $collapsed && `
    &:hover::after {
      content: attr(data-tooltip);
      position: absolute;
      left: calc(100% + ${theme.spacing[2]});
      top: 50%;
      transform: translateY(-50%);
      background: ${theme.colors.gray[900]};
      color: ${theme.colors.primary.white};
      padding: ${theme.spacing[2]} ${theme.spacing[3]};
      border-radius: ${theme.borderRadius.md};
      font-size: ${theme.typography.fontSize.sm};
      white-space: nowrap;
      z-index: ${theme.zIndex.tooltip};
      box-shadow: ${theme.shadows.lg};
      border: 1px solid ${theme.colors.gray[700]};
      
      /* Tooltip arrow */
      &::before {
        content: '';
        position: absolute;
        right: 100%;
        top: 50%;
        transform: translateY(-50%);
        border: 5px solid transparent;
        border-right-color: ${theme.colors.gray[700]};
      }
      
      /* Inner arrow */
      &::after {
        content: '';
        position: absolute;
        right: calc(100% - 1px);
        top: 50%;
        transform: translateY(-50%);
        border: 4px solid transparent;
        border-right-color: ${theme.colors.gray[900]};
      }
    }
  `}
`;

export const NavigationItem: React.FC<NavigationItemProps> = ({
    href,
    icon,
    label,
    collapsed,
    isActive,
    onClick,
    className
}) => {
    const handleClick = (e: React.MouseEvent) => {
        if (onClick) {
            onClick();
        }
    };

    return (
        <TooltipWrapper
            $collapsed={collapsed}
            data-tooltip={collapsed ? label : undefined}
            className={className}
        >
            <NavigationLink
                href={href}
                $collapsed={collapsed}
                $isActive={isActive}
                onClick={handleClick}
                aria-label={collapsed ? label : undefined}
                aria-current={isActive ? 'page' : undefined}
            >
                <IconWrapper $collapsed={collapsed}>
                    {icon}
                </IconWrapper>
                <LabelWrapper $collapsed={collapsed}>
                    {label}
                </LabelWrapper>
            </NavigationLink>
        </TooltipWrapper>
    );
};

export default NavigationItem;