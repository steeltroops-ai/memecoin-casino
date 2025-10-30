/**
 * Sidebar Component with collapsible functionality and DJI color scheme
 * Based on requirements 1.2, 2.1, 6.1, 6.3
 */

'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { usePathname } from 'next/navigation';
import { NavigationItem } from './NavigationItem';
import { GameCategory } from './GameCategory';

// Icons (using simple SVG icons for now)
const HomeIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
    </svg>
);

const GamesIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
);

const PoolsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
);

const HistoryIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z" />
    </svg>
);

const StatsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" />
    </svg>
);

const CoinIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
    </svg>
);

const DiceIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8" cy="8" r="1" />
        <circle cx="16" cy="8" r="1" />
        <circle cx="8" cy="16" r="1" />
        <circle cx="16" cy="16" r="1" />
        <circle cx="12" cy="12" r="1" />
    </svg>
);

const RouletteIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
    </svg>
);

const MenuIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
    </svg>
);

const ChevronLeftIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
    </svg>
);

interface SidebarProps {
    className?: string;
    defaultCollapsed?: boolean;
}

const SidebarContainer = styled.aside<{ $collapsed: boolean; $isMobile: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: ${({ $collapsed }) =>
        $collapsed ? '4rem' : '17.5rem'};
  background: rgba(26, 26, 26, 0.95);
  backdrop-filter: blur(10px);
  border-right: 1px solid ${({ theme }) => theme.colors.gray[800]};
  z-index: ${({ theme }) => theme.zIndex.docked};
  transition: all ${({ theme }) => theme.animations.duration.slow} ${({ theme }) => theme.animations.easing.easeInOut};
  overflow: hidden;
  
  /* Mobile behavior */
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    transform: ${({ $collapsed }) => $collapsed ? 'translateX(-100%)' : 'translateX(0)'};
    width: 17.5rem;
    box-shadow: ${({ $collapsed, theme }) =>
        $collapsed ? 'none' : theme.shadows.xl};
  }
`;

const SidebarHeader = styled.div<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => $collapsed ? 'center' : 'space-between'};
  padding: ${({ theme }) => theme.spacing[4]};
  height: 4rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray[800]};
`;

const SidebarTitle = styled.h2<{ $collapsed: boolean }>`
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.primary.white};
  margin: 0;
  opacity: ${({ $collapsed }) => $collapsed ? 0 : 1};
  transition: opacity ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  white-space: nowrap;
`;

const CollapseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.gray[700]};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  color: ${({ theme }) => theme.colors.gray[300]};
  cursor: pointer;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  &:hover {
    background: ${({ theme }) => theme.colors.gray[800]};
    border-color: ${({ theme }) => theme.colors.blue.primary};
    color: ${({ theme }) => theme.colors.blue.bright};
  }
  
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
  }
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    display: none;
  }
`;

const SidebarContent = styled.div`
  display: flex;
  flex-direction: column;
  height: calc(100vh - 4rem);
  overflow-y: auto;
  overflow-x: hidden;
  
  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.gray[700]};
    border-radius: 2px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: ${({ theme }) => theme.colors.gray[600]};
  }
`;

const NavigationSection = styled.section`
  padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[2]};
`;

const SectionTitle = styled.h3<{ $collapsed: boolean }>`
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.gray[400]};
  text-transform: uppercase;
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.wide};
  margin: 0 0 ${({ theme }) => theme.spacing[3]} 0;
  padding: 0 ${({ theme }) => theme.spacing[3]};
  opacity: ${({ $collapsed }) => $collapsed ? 0 : 1};
  transition: opacity ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  white-space: nowrap;
`;

const NavigationList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[1]};
`;

const MobileOverlay = styled.div<{ $visible: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: ${({ theme }) => theme.zIndex.overlay};
  opacity: ${({ $visible }) => $visible ? 1 : 0};
  visibility: ${({ $visible }) => $visible ? 'visible' : 'hidden'};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    display: none;
  }
`;

export const Sidebar: React.FC<SidebarProps> = ({
    className,
    defaultCollapsed = false
}) => {
    const [collapsed, setCollapsed] = useState(defaultCollapsed);
    const [isMobile, setIsMobile] = useState(false);
    const pathname = usePathname();

    // Handle responsive behavior
    useEffect(() => {
        const checkMobile = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            if (mobile) {
                setCollapsed(true);
            }
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Close sidebar on mobile when route changes
    useEffect(() => {
        if (isMobile) {
            setCollapsed(true);
        }
    }, [pathname, isMobile]);

    const toggleCollapsed = () => {
        setCollapsed(!collapsed);
    };

    const handleOverlayClick = () => {
        if (isMobile) {
            setCollapsed(true);
        }
    };

    // Main navigation items
    const mainNavItems = [
        { label: 'Dashboard', href: '/', icon: <HomeIcon /> },
        { label: 'Pools', href: '/pools', icon: <PoolsIcon /> },
        { label: 'History', href: '/history', icon: <HistoryIcon /> },
        { label: 'Statistics', href: '/stats', icon: <StatsIcon /> },
    ];

    // Game categories
    const gameCategories = [
        { label: 'Coin Flip', href: '/games/coinflip', icon: <CoinIcon />, gameType: 'coinflip' },
        { label: 'Dice Roll', href: '/games/dice', icon: <DiceIcon />, gameType: 'dice' },
        { label: 'Roulette', href: '/games/roulette', icon: <RouletteIcon />, gameType: 'roulette' },
    ];

    return (
        <>
            <MobileOverlay $visible={isMobile && !collapsed} onClick={handleOverlayClick} />
            <SidebarContainer
                $collapsed={collapsed}
                $isMobile={isMobile}
                className={className}
            >
                <SidebarHeader $collapsed={collapsed}>
                    <SidebarTitle $collapsed={collapsed}>
                        Casino
                    </SidebarTitle>
                    <CollapseButton
                        onClick={toggleCollapsed}
                        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        <ChevronLeftIcon />
                    </CollapseButton>
                </SidebarHeader>

                <SidebarContent>
                    <NavigationSection>
                        <SectionTitle $collapsed={collapsed}>Navigation</SectionTitle>
                        <NavigationList>
                            {mainNavItems.map((item) => (
                                <li key={item.href}>
                                    <NavigationItem
                                        href={item.href}
                                        icon={item.icon}
                                        label={item.label}
                                        collapsed={collapsed}
                                        isActive={pathname === item.href}
                                    />
                                </li>
                            ))}
                        </NavigationList>
                    </NavigationSection>

                    <NavigationSection>
                        <SectionTitle $collapsed={collapsed}>Games</SectionTitle>
                        <NavigationList>
                            {gameCategories.map((game) => (
                                <li key={game.href}>
                                    <GameCategory
                                        href={game.href}
                                        icon={game.icon}
                                        label={game.label}
                                        gameType={game.gameType}
                                        collapsed={collapsed}
                                        isActive={pathname === game.href || pathname.startsWith(`/games/${game.gameType}`)}
                                    />
                                </li>
                            ))}
                        </NavigationList>
                    </NavigationSection>
                </SidebarContent>
            </SidebarContainer>
        </>
    );
};

export default Sidebar;