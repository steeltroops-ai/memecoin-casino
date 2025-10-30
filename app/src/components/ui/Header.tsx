/**
 * Header Component with DJI gradient background and Stake-style layout
 * Based on requirements 1.1, 1.4, 5.3, 6.3
 */

'use client';

import React from 'react';
import styled from 'styled-components';
import { Logo } from './Logo';
import { Navigation } from './Navigation';
import { WalletConnection } from './WalletConnection';
import { MobileMenu } from './MobileMenu';

interface NavigationItem {
    label: string;
    href: string;
    icon?: React.ReactNode;
}

interface HeaderProps {
    navigationItems?: NavigationItem[];
    className?: string;
}

const HeaderContainer = styled.header`
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.zIndex.sticky};
  width: 100%;
  height: 64px;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary.black} 0%, ${({ theme }) => theme.colors.secondary.black} 100%);
  border-bottom: 1px solid ${({ theme }) => theme.colors.secondary.darkGray};
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
`;

const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing[6]};
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    padding: 0 ${({ theme }) => theme.spacing[4]};
  }
`;

const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[8]};
  flex: 1;
`;

const CenterSection = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 2;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    display: none;
  }
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing[4]};
  flex: 1;
`;

const MobileSection = styled.div`
  display: none;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    display: flex;
    align-items: center;
  }
`;

const LogoSection = styled.div`
  display: flex;
  align-items: center;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    flex: 1;
    justify-content: center;
  }
`;

export const Header: React.FC<HeaderProps> = ({
    navigationItems,
    className
}) => {
    return (
        <HeaderContainer className={className}>
            <HeaderContent>
                {/* Left Section - Mobile Menu + Logo on Desktop */}
                <LeftSection>
                    <MobileSection>
                        <MobileMenu items={navigationItems} />
                    </MobileSection>

                    <LogoSection>
                        <Logo size="md" />
                    </LogoSection>
                </LeftSection>

                {/* Center Section - Navigation on Desktop */}
                <CenterSection>
                    <Navigation items={navigationItems} />
                </CenterSection>

                {/* Right Section - Wallet Connection */}
                <RightSection>
                    <WalletConnection />
                </RightSection>
            </HeaderContent>
        </HeaderContainer>
    );
};

export default Header;