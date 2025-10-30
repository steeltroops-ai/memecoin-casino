/**
 * Sidebar Component Tests
 * Testing collapsible functionality and responsive behavior
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../styles/theme';
import { Sidebar } from '../Sidebar';

// Mock Next.js router
jest.mock('next/navigation', () => ({
    usePathname: () => '/',
}));

// Mock window.innerWidth for responsive tests
const mockInnerWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: width,
    });
    window.dispatchEvent(new Event('resize'));
};

const renderWithTheme = (component: React.ReactElement) => {
    return render(
        <ThemeProvider theme={theme}>
            {component}
        </ThemeProvider>
    );
};

describe('Sidebar Component', () => {
    beforeEach(() => {
        // Reset window width to desktop
        mockInnerWidth(1024);
    });

    it('renders with default expanded state', () => {
        renderWithTheme(<Sidebar />);

        expect(screen.getByText('Casino')).toBeInTheDocument();
        expect(screen.getByText('Navigation')).toBeInTheDocument();
        expect(screen.getByText('Games')).toBeInTheDocument();
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Coin Flip')).toBeInTheDocument();
    });

    it('can be collapsed and expanded', async () => {
        renderWithTheme(<Sidebar />);

        const collapseButton = screen.getByLabelText('Collapse sidebar');
        fireEvent.click(collapseButton);

        // Wait for animation to complete
        await waitFor(() => {
            expect(screen.getByLabelText('Expand sidebar')).toBeInTheDocument();
        });
    });

    it('starts collapsed when defaultCollapsed is true', () => {
        renderWithTheme(<Sidebar defaultCollapsed={true} />);

        expect(screen.getByLabelText('Expand sidebar')).toBeInTheDocument();
    });

    it('shows navigation items with correct links', () => {
        renderWithTheme(<Sidebar />);

        expect(screen.getByRole('link', { name: /dashboard/i })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: /pools/i })).toHaveAttribute('href', '/pools');
        expect(screen.getByRole('link', { name: /history/i })).toHaveAttribute('href', '/history');
        expect(screen.getByRole('link', { name: /statistics/i })).toHaveAttribute('href', '/stats');
    });

    it('shows game categories with correct links', () => {
        renderWithTheme(<Sidebar />);

        expect(screen.getByRole('link', { name: /coin flip/i })).toHaveAttribute('href', '/games/coinflip');
        expect(screen.getByRole('link', { name: /dice roll/i })).toHaveAttribute('href', '/games/dice');
        expect(screen.getByRole('link', { name: /roulette/i })).toHaveAttribute('href', '/games/roulette');
    });

    it('handles mobile responsive behavior', async () => {
        renderWithTheme(<Sidebar />);

        // Simulate mobile viewport
        mockInnerWidth(600);

        await waitFor(() => {
            // On mobile, sidebar should be collapsed by default
            expect(screen.getByLabelText('Expand sidebar')).toBeInTheDocument();
        });
    });

    it('has proper accessibility attributes', () => {
        renderWithTheme(<Sidebar />);

        const collapseButton = screen.getByLabelText('Collapse sidebar');
        expect(collapseButton).toBeInTheDocument();

        // Check that navigation items have proper aria attributes
        const dashboardLink = screen.getByRole('link', { name: /dashboard/i });
        expect(dashboardLink).toHaveAttribute('aria-current', 'page');
    });

    it('applies active states correctly', () => {
        renderWithTheme(<Sidebar />);

        // Dashboard should be active since pathname is '/'
        const dashboardLink = screen.getByRole('link', { name: /dashboard/i });
        expect(dashboardLink).toHaveAttribute('aria-current', 'page');
    });
});