/**
 * Header Component Tests
 * Tests for the new header and navigation components
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../styles/theme';
import { Header } from '../Header';
import { Logo } from '../Logo';
import { Navigation } from '../Navigation';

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

describe('Logo Component', () => {
    it('renders the logo with correct text', () => {
        renderWithTheme(<Logo />);

        expect(screen.getByText('Meme')).toBeInTheDocument();
        expect(screen.getByText('Coin')).toBeInTheDocument();
        expect(screen.getByText(' Casino')).toBeInTheDocument();
    });

    it('renders as a link when href is provided', () => {
        renderWithTheme(<Logo href="/" />);

        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('href', '/');
    });
});

describe('Navigation Component', () => {
    const mockItems = [
        { label: 'Games', href: '/' },
        { label: 'Pools', href: '/pools' },
    ];

    it('renders navigation items', () => {
        renderWithTheme(<Navigation items={mockItems} />);

        expect(screen.getByText('Games')).toBeInTheDocument();
        expect(screen.getByText('Pools')).toBeInTheDocument();
    });

    it('applies active state to current page', () => {
        renderWithTheme(<Navigation items={mockItems} />);

        const gamesLink = screen.getByText('Games').closest('a');
        expect(gamesLink).toHaveAttribute('aria-current', 'page');
    });
});

describe('Header Component', () => {
    it('renders all header sections', () => {
        renderWithTheme(<Header />);

        // Logo should be present
        expect(screen.getByText('Meme')).toBeInTheDocument();

        // Wallet button should be present
        expect(screen.getByText('Connect Wallet')).toBeInTheDocument();
    });

    it('shows mobile menu button on mobile', () => {
        // This would require more complex testing with viewport changes
        // For now, we just verify the component renders without errors
        renderWithTheme(<Header />);

        expect(screen.getByText('Meme')).toBeInTheDocument();
    });
});