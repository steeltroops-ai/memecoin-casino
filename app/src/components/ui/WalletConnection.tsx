/**
 * WalletConnection Component with balance display and user dropdown
 * Based on requirements 1.1, 1.4
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useTokenBalance } from '../../hooks/useTokenBalance';

interface WalletConnectionProps {
    className?: string;
}

const WalletContainer = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  position: relative;
`;

const BalanceDisplay = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: ${({ theme }) => theme.spacing[1]};
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  backdrop-filter: blur(10px);
  
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    display: none;
  }
`;

const BalanceLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.gray[400]};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-transform: uppercase;
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.wide};
`;

const BalanceAmount = styled.span`
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.neon.green};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const WalletInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  cursor: pointer;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  backdrop-filter: blur(10px);
  
  &:hover {
    background: rgba(0, 170, 255, 0.1);
    border-color: ${({ theme }) => theme.colors.blue.primary};
  }
`;

const WalletAddress = styled.span`
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.primary.white};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`;

const StatusIndicator = styled.div<{ $connected: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${({ $connected, theme }) =>
        $connected ? theme.colors.status.success : theme.colors.status.error};
  box-shadow: 0 0 8px ${({ $connected, theme }) =>
        $connected ? theme.colors.status.success : theme.colors.status.error};
`;

const Dropdown = styled.div<{ $isOpen: boolean }>`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: ${({ theme }) => theme.spacing[2]};
  min-width: 200px;
  background: ${({ theme }) => theme.colors.secondary.black};
  border: 1px solid ${({ theme }) => theme.colors.secondary.darkGray};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  backdrop-filter: blur(20px);
  z-index: ${({ theme }) => theme.zIndex.dropdown};
  
  opacity: ${({ $isOpen }) => $isOpen ? 1 : 0};
  visibility: ${({ $isOpen }) => $isOpen ? 'visible' : 'hidden'};
  transform: ${({ $isOpen }) => $isOpen ? 'translateY(0)' : 'translateY(-10px)'};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
`;

const DropdownItem = styled.button`
  width: 100%;
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  text-align: left;
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.primary.white};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  cursor: pointer;
  transition: background-color ${({ theme }) => theme.animations.duration.fast} ${({ theme }) => theme.animations.easing.easeInOut};
  
  &:first-child {
    border-radius: ${({ theme }) => theme.borderRadius.lg} ${({ theme }) => theme.borderRadius.lg} 0 0;
  }
  
  &:last-child {
    border-radius: 0 0 ${({ theme }) => theme.borderRadius.lg} ${({ theme }) => theme.borderRadius.lg};
  }
  
  &:hover {
    background-color: rgba(0, 170, 255, 0.1);
  }
  
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: -2px;
  }
`;

const StyledWalletButton = styled(WalletMultiButton)`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.blue.primary}, ${({ theme }) => theme.colors.blue.secondary}) !important;
  border: 1px solid ${({ theme }) => theme.colors.blue.primary} !important;
  border-radius: ${({ theme }) => theme.borderRadius.lg} !important;
  font-family: ${({ theme }) => theme.typography.fontFamily.primary} !important;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium} !important;
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[4]} !important;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut} !important;
  
  &:hover {
    background: linear-gradient(135deg, ${({ theme }) => theme.colors.blue.bright}, ${({ theme }) => theme.colors.blue.primary}) !important;
    box-shadow: ${({ theme }) => theme.shadows.glow} !important;
    transform: translateY(-1px) !important;
  }
  
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright} !important;
    outline-offset: 2px !important;
  }
`;

export const WalletConnection: React.FC<WalletConnectionProps> = ({ className }) => {
    const { publicKey, connected, disconnect } = useWallet();
    const { balance, loading: balanceLoading } = useTokenBalance();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const formatPublicKey = (key: string) => {
        return `${key.slice(0, 4)}...${key.slice(-4)}`;
    };

    const formatBalance = (balance: number) => {
        if (balance === 0) return '0.00';
        if (balance < 0.01) return '<0.01';
        return balance.toFixed(2);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (!connected || !publicKey) {
        return (
            <WalletContainer className={className}>
                <StyledWalletButton />
            </WalletContainer>
        );
    }

    return (
        <WalletContainer className={className} ref={dropdownRef}>
            {/* Balance Display */}
            <BalanceDisplay>
                <BalanceLabel>Balance</BalanceLabel>
                <BalanceAmount>
                    {balanceLoading ? '...' : `${formatBalance(balance)} SOL`}
                </BalanceAmount>
            </BalanceDisplay>

            {/* Wallet Info */}
            <WalletInfo
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setIsDropdownOpen(!isDropdownOpen);
                    }
                }}
            >
                <StatusIndicator $connected={connected} />
                <WalletAddress>
                    {formatPublicKey(publicKey.toString())}
                </WalletAddress>
            </WalletInfo>

            {/* Dropdown Menu */}
            <Dropdown $isOpen={isDropdownOpen}>
                <DropdownItem onClick={() => {
                    navigator.clipboard.writeText(publicKey.toString());
                    setIsDropdownOpen(false);
                }}>
                    Copy Address
                </DropdownItem>
                <DropdownItem onClick={() => {
                    disconnect();
                    setIsDropdownOpen(false);
                }}>
                    Disconnect
                </DropdownItem>
            </Dropdown>
        </WalletContainer>
    );
};

export default WalletConnection;