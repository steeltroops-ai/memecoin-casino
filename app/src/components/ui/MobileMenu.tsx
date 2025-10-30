/**
 * MobileMenu Component with hamburger menu and slide-out animation
 * Based on requirements 5.3, 6.3
 */

'use client';

import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavigationItem {
    label: string;
    href: string;
    icon?: React.ReactNode;
}

interface MobileMenuProps {
    items?: NavigationItem[];
    className?: string;
}

const defaultNavigationItems: NavigationItem[] = [
    { label: 'Games', href: '/' },
    { label: 'Pools', href: '/pools' },
    { label: 'History', href: '/history' },
    { label: 'Stats', href: '/stats' },
];

const slideIn = keyframes`
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
`;

const slideOut = keyframes`
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-100%);
  }
`;

const MobileMenuContainer = styled.div`
  display: none;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    display: block;
  }
`;

const HamburgerButton = styled.button<{ $isOpen: boolean }>`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  z-index: ${({ theme }) => theme.zIndex.modal + 1};
  position: relative;
  
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
    border-radius: ${({ theme }) => theme.borderRadius.base};
  }
`;

const HamburgerLine = styled.span<{ $isOpen: boolean; $position: 'top' | 'middle' | 'bottom' }>`
  display: block;
  width: 24px;
  height: 2px;
  background-color: ${({ theme }) => theme.colors.primary.white};
  margin: 2px 0;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  transform-origin: center;
  
  ${({ $isOpen, $position }) => {
        if (!$isOpen) return '';

        switch ($position) {
            case 'top':
                return `
          transform: translateY(6px) rotate(45deg);
        `;
            case 'middle':
                return `
          opacity: 0;
          transform: scaleX(0);
        `;
            case 'bottom':
                return `
          transform: translateY(-6px) rotate(-45deg);
        `;
            default:
                return '';
        }
    }}
`;

const Overlay = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: ${({ theme }) => theme.zIndex.modal};
  opacity: ${({ $isOpen }) => $isOpen ? 1 : 0};
  visibility: ${({ $isOpen }) => $isOpen ? 'visible' : 'hidden'};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  backdrop-filter: blur(4px);
`;

const MenuPanel = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 280px;
  background: ${({ theme }) => theme.colors.secondary.black};
  border-right: 1px solid ${({ theme }) => theme.colors.secondary.darkGray};
  z-index: ${({ theme }) => theme.zIndex.modal + 1};
  padding: ${({ theme }) => theme.spacing[6]} 0;
  overflow-y: auto;
  
  animation: ${({ $isOpen }) => $isOpen ? slideIn : slideOut} 
    ${({ theme }) => theme.animations.duration.normal} 
    ${({ theme }) => theme.animations.easing.easeInOut};
  
  transform: ${({ $isOpen }) => $isOpen ? 'translateX(0)' : 'translateX(-100%)'};
`;

const MenuHeader = styled.div`
  padding: 0 ${({ theme }) => theme.spacing[6]} ${({ theme }) => theme.spacing[6]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.secondary.darkGray};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const MenuTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.primary.white};
  margin: 0;
`;

const MenuList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const MenuItem = styled.li`
  margin: 0;
`;

const MenuLink = styled(Link) <{ $isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[6]};
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-decoration: none;
  transition: all ${({ theme }) => theme.animations.duration.fast} ${({ theme }) => theme.animations.easing.easeInOut};
  
  color: ${({ $isActive, theme }) =>
        $isActive ? theme.colors.blue.bright : theme.colors.gray[300]};
  
  background-color: ${({ $isActive, theme }) =>
        $isActive ? 'rgba(0, 170, 255, 0.1)' : 'transparent'};
  
  border-left: 3px solid ${({ $isActive, theme }) =>
        $isActive ? theme.colors.blue.primary : 'transparent'};
  
  &:hover {
    color: ${({ theme }) => theme.colors.blue.bright};
    background-color: rgba(0, 170, 255, 0.05);
  }
  
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: -2px;
  }
`;

const IconWrapper = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
`;

export const MobileMenu: React.FC<MobileMenuProps> = ({
    items = defaultNavigationItems,
    className
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    // Close menu when route changes
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    // Prevent body scroll when menu is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Close menu on escape key
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    return (
        <MobileMenuContainer className={className}>
            {/* Hamburger Button */}
            <HamburgerButton
                $isOpen={isOpen}
                onClick={toggleMenu}
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isOpen}
            >
                <HamburgerLine $isOpen={isOpen} $position="top" />
                <HamburgerLine $isOpen={isOpen} $position="middle" />
                <HamburgerLine $isOpen={isOpen} $position="bottom" />
            </HamburgerButton>

            {/* Overlay */}
            <Overlay
                $isOpen={isOpen}
                onClick={() => setIsOpen(false)}
                aria-hidden="true"
            />

            {/* Menu Panel */}
            <MenuPanel $isOpen={isOpen}>
                <MenuHeader>
                    <MenuTitle>Navigation</MenuTitle>
                </MenuHeader>

                <MenuList>
                    {items.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/' && pathname.startsWith(item.href));

                        return (
                            <MenuItem key={item.href}>
                                <MenuLink
                                    href={item.href}
                                    $isActive={isActive}
                                    aria-current={isActive ? 'page' : undefined}
                                >
                                    {item.icon && (
                                        <IconWrapper>
                                            {item.icon}
                                        </IconWrapper>
                                    )}
                                    {item.label}
                                </MenuLink>
                            </MenuItem>
                        );
                    })}
                </MenuList>
            </MenuPanel>
        </MobileMenuContainer>
    );
};

export default MobileMenu;