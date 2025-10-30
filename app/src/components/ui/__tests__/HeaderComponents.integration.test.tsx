/**
 * Header Components Integration Test
 * Verifies that all header components work together correctly
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../styles/theme';
import { Header } from '../Header';

// Mock Next.js router
jest.mock('next/navigation', () => ({
    usePathname: () => '/',
}));

// Mock Solana wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        publicKey: null,
        connected: false,
        connecting: false,
        disconnect: jest.fn(),
    }),
}));

// Mock wallet adapter UI
jest.mock('@solana/wallet-adapter-react-ui', () => ({
    WalletMultiButton: () => <button>Connect Wallet</button>,
}));

// Mock token balance hook
jest.mock('../../../hooks/useTokenBalance', () => ({
    useTokenBalance: () => ({
        balance: 0,
        loading: false,
    }),
}));

const renderWithTheme = (component: React.ReactElement) => {
    return render(
        <ThemeProvider theme={theme}>
            {component}
        </ThemeProvider>
    );
};

describe('Header Integration', () => {
    it('renders complete header with all components', () => {
        renderWithTheme(<Header />);

        // Logo should be present
        expect(screen.getByText('Meme')).toBeInTheDocument();
        expect(screen.getByText('Coin')).toBeInTheDocument();
        expect(screen.getByText(' Casino')).toBeInTheDocument();

        // Navigation should be present (on desktop)
        expect(screen.getByText('Games')).toBeInTheDocument();
        expect(screen.getByText('Pools')).toBeInTheDocument();
        expect(screen.getByText('History')).toBeInTheDocument();
        expect(screen.getByText('Stats')).toBeInTheDocument();

        // Wallet button should be present
        expect(screen.getByText('Connect Wallet')).toBeInTheDocument();
    });

    it('renders with custom navigation items', () => {
        const customItems = [
            { label: 'Custom Game', href: '/custom' },
            { label: 'Custom Pool', href: '/custom-pool' },
        ];

        renderWithTheme(<Header navigationItems={customItems} />);

        expect(screen.getByText('Custom Game')).toBeInTheDocument();
        expect(screen.getByText('Custom Pool')).toBeInTheDocument();
    });
});

describe('Header Components Verification', () => {
    it('verifies all required components are implemented', () => {
        // This test ensures all components from the task are properly exported
        const { Logo } = require('../Logo');
        const { Navigation } = require('../Navigation');
        const { WalletConnection } = require('../WalletConnection');
        const { MobileMenu } = require('../MobileMenu');
        const { Header } = require('../Header');

        expect(Logo).toBeDefined();
        expect(Navigation).toBeDefined();
        expect(WalletConnection).toBeDefined();
        expect(MobileMenu).toBeDefined();
        expect(Header).toBeDefined();
    });
});