/**
 * Logo Component with DJI-inspired typography and responsive sizing
 * Based on requirements 1.1, 1.4, 5.3
 */

'use client';

import React from 'react';
import styled from 'styled-components';
import Link from 'next/link';

interface LogoProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    href?: string;
}

const LogoContainer = styled.div<{ $size: LogoProps['size'] }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[1]};
  
  ${({ $size, theme }) => {
        switch ($size) {
            case 'sm':
                return `
          font-size: ${theme.typography.fontSize.lg};
        `;
            case 'lg':
                return `
          font-size: ${theme.typography.fontSize['3xl']};
        `;
            default:
                return `
          font-size: ${theme.typography.fontSize['2xl']};
        `;
        }
    }}
`;

const LogoLink = styled(Link)`
  text-decoration: none;
  color: inherit;
  transition: opacity ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  &:hover {
    opacity: 0.8;
  }
  
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
    border-radius: ${({ theme }) => theme.borderRadius.base};
  }
`;

const LogoText = styled.span`
  font-family: ${({ theme }) => theme.typography.fontFamily.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  line-height: 1;
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.tight};
`;

const MemeText = styled.span`
  color: ${({ theme }) => theme.colors.neon.green};
`;

const CoinText = styled.span`
  color: ${({ theme }) => theme.colors.neon.purple};
`;

const CasinoText = styled.span`
  color: ${({ theme }) => theme.colors.primary.white};
`;

export const Logo: React.FC<LogoProps> = ({
    size = 'md',
    className,
    href = '/'
}) => {
    const logoContent = (
        <LogoContainer $size={size} className={className}>
            <LogoText>
                <MemeText>Meme</MemeText>
                <CoinText>Coin</CoinText>
                <CasinoText> Casino</CasinoText>
            </LogoText>
        </LogoContainer>
    );

    if (href) {
        return (
            <LogoLink href={href}>
                {logoContent}
            </LogoLink>
        );
    }

    return logoContent;
};

export default Logo;