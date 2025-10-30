/**
 * Navigation Component with Stake-style horizontal menu and hover effects
 * Based on requirements 1.1, 6.3
 */

'use client';

import React from 'react';
import styled from 'styled-components';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavigationItem {
    label: string;
    href: string;
    icon?: React.ReactNode;
}

interface NavigationProps {
    items?: NavigationItem[];
    className?: string;
}

const defaultNavigationItems: NavigationItem[] = [
    { label: 'Games', href: '/' },
    { label: 'Pools', href: '/pools' },
    { label: 'History', href: '/history' },
    { label: 'Stats', href: '/stats' },
];

const NavigationContainer = styled.nav`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[6]};
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    display: none;
  }
`;

const NavigationList = styled.ul`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[6]};
  list-style: none;
  margin: 0;
  padding: 0;
`;

const NavigationItem = styled.li`
  position: relative;
`;

const NavigationLink = styled(Link) <{ $isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-decoration: none;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  color: ${({ $isActive, theme }) =>
        $isActive ? theme.colors.blue.bright : theme.colors.gray[300]};
  
  &:hover {
    color: ${({ theme }) => theme.colors.blue.bright};
    background-color: rgba(0, 170, 255, 0.1);
    transform: translateY(-1px);
  }
  
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
  }
  
  &:active {
    transform: translateY(0);
  }
  
  /* Active indicator */
  ${({ $isActive, theme }) => $isActive && `
    background-color: rgba(0, 170, 255, 0.15);
    
    &::after {
      content: '';
      position: absolute;
      bottom: -8px;
      left: 50%;
      transform: translateX(-50%);
      width: 24px;
      height: 2px;
      background: linear-gradient(90deg, ${theme.colors.blue.primary}, ${theme.colors.blue.bright});
      border-radius: 1px;
    }
  `}
`;

const IconWrapper = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
`;

export const Navigation: React.FC<NavigationProps> = ({
    items = defaultNavigationItems,
    className
}) => {
    const pathname = usePathname();

    return (
        <NavigationContainer className={className}>
            <NavigationList>
                {items.map((item) => {
                    const isActive = pathname === item.href ||
                        (item.href !== '/' && pathname.startsWith(item.href));

                    return (
                        <NavigationItem key={item.href}>
                            <NavigationLink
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
                            </NavigationLink>
                        </NavigationItem>
                    );
                })}
            </NavigationList>
        </NavigationContainer>
    );
};

export default Navigation;