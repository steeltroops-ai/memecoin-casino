/**
 * Sidebar Integration Tests
 * Testing the complete sidebar navigation system
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../styles/theme';
import { SidebarDemo } from '../SidebarDemo';

// Mock Next.js router
jest.mock('next/navigation', () => ({
    usePathname: () => '/',
}));

const renderWithTheme = (component: React.ReactElement) => {
    return render(
        <ThemeProvider theme={theme}>
            {component}
        </ThemeProvider>
    );
};

describe('Sidebar Integration', () => {
    it('renders the complete sidebar demo without errors', () => {
        renderWithTheme(<SidebarDemo />);

        expect(screen.getByText('Sidebar Navigation Demo')).toBeInTheDocument();
        expect(screen.getByText('Casino')).toBeInTheDocument();
    });

    it('shows all navigation sections', () => {
        renderWithTheme(<SidebarDemo />);

        // Check main navigation
        expect(screen.getByText('Navigation')).toBeInTheDocument();
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Pools')).toBeInTheDocument();
        expect(screen.getByText('History')).toBeInTheDocument();
        expect(screen.getByText('Statistics')).toBeInTheDocument();

        // Check game categories
        expect(screen.getByText('Games')).toBeInTheDocument();
        expect(screen.getByText('Coin Flip')).toBeInTheDocument();
        expect(screen.getByText('Dice Roll')).toBeInTheDocument();
        expect(screen.getByText('Roulette')).toBeInTheDocument();
    });

    it('has proper navigation links', () => {
        renderWithTheme(<SidebarDemo />);

        expect(screen.getByRole('link', { name: /dashboard/i })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: /pools/i })).toHaveAttribute('href', '/pools');
        expect(screen.getByRole('link', { name: /coin flip/i })).toHaveAttribute('href', '/games/coinflip');
        expect(screen.getByRole('link', { name: /dice roll/i })).toHaveAttribute('href', '/games/dice');
        expect(screen.getByRole('link', { name: /roulette/i })).toHaveAttribute('href', '/games/roulette');
    });
});