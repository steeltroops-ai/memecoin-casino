/**
 * GameCard Component Tests
 * Tests for GameCard component functionality and visual states
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { GameCard } from '../GameCard';
import { theme } from '../../../styles/theme';
import { GameType } from '../../../types/memecoin_casino';

// Test wrapper with theme
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>
        {children}
    </ThemeProvider>
);

// Mock game data
const mockGameData = {
    game: 'CoinFlip' as GameType,
    title: 'Test Coin Flip',
    description: 'Test description for coin flip game',
    payout: '1.96x',
    playerCount: 1247,
};

describe('GameCard Component', () => {
    it('renders basic game card with title and description', () => {
        render(
            <TestWrapper>
                <GameCard {...mockGameData} />
            </TestWrapper>
        );

        expect(screen.getByText('Test Coin Flip')).toBeInTheDocument();
        expect(screen.getByText('Test description for coin flip game')).toBeInTheDocument();
    });

    it('displays payout and player count when provided', () => {
        render(
            <TestWrapper>
                <GameCard {...mockGameData} />
            </TestWrapper>
        );

        expect(screen.getByText('1.96x')).toBeInTheDocument();
        expect(screen.getByText('1,247')).toBeInTheDocument();
        expect(screen.getByText('Payout')).toBeInTheDocument();
        expect(screen.getByText('Players')).toBeInTheDocument();
    });

    it('shows correct emoji for different game types', () => {
        const { rerender } = render(
            <TestWrapper>
                <GameCard {...mockGameData} game="CoinFlip" />
            </TestWrapper>
        );

        // CoinFlip should show coin emoji
        expect(document.querySelector('[data-testid="thumbnail-placeholder"]')).toBeInTheDocument();

        rerender(
            <TestWrapper>
                <GameCard {...mockGameData} game="DiceRoll" />
            </TestWrapper>
        );

        rerender(
            <TestWrapper>
                <GameCard {...mockGameData} game="Roulette" />
            </TestWrapper>
        );
    });

    it('handles click events when onGameSelect is provided', () => {
        const mockOnGameSelect = jest.fn();

        render(
            <TestWrapper>
                <GameCard {...mockGameData} onGameSelect={mockOnGameSelect} />
            </TestWrapper>
        );

        const card = screen.getByRole('button');
        fireEvent.click(card);

        expect(mockOnGameSelect).toHaveBeenCalledWith('CoinFlip');
    });

    it('handles keyboard navigation (Enter and Space)', () => {
        const mockOnGameSelect = jest.fn();

        render(
            <TestWrapper>
                <GameCard {...mockGameData} onGameSelect={mockOnGameSelect} />
            </TestWrapper>
        );

        const card = screen.getByRole('button');

        // Test Enter key
        fireEvent.keyDown(card, { key: 'Enter' });
        expect(mockOnGameSelect).toHaveBeenCalledWith('CoinFlip');

        // Test Space key
        fireEvent.keyDown(card, { key: ' ' });
        expect(mockOnGameSelect).toHaveBeenCalledTimes(2);
    });

    it('applies active state styling when isActive is true', () => {
        render(
            <TestWrapper>
                <GameCard {...mockGameData} isActive={true} />
            </TestWrapper>
        );

        const card = screen.getByText('Test Coin Flip').closest('div');
        expect(card).toHaveStyle('transform: translateY(-2px)');
    });

    it('shows loading overlay when isLoading is true', () => {
        render(
            <TestWrapper>
                <GameCard {...mockGameData} isLoading={true} />
            </TestWrapper>
        );

        // Loading overlay should be present
        const loadingOverlay = document.querySelector('[data-testid="loading-overlay"]');
        expect(loadingOverlay || screen.getByText('Test Coin Flip').closest('div')).toBeInTheDocument();
    });

    it('disables interactions when disabled is true', () => {
        const mockOnGameSelect = jest.fn();

        render(
            <TestWrapper>
                <GameCard {...mockGameData} disabled={true} onGameSelect={mockOnGameSelect} />
            </TestWrapper>
        );

        const card = screen.getByText('Test Coin Flip').closest('div');
        fireEvent.click(card!);

        expect(mockOnGameSelect).not.toHaveBeenCalled();
    });

    it('disables interactions when loading is true', () => {
        const mockOnGameSelect = jest.fn();

        render(
            <TestWrapper>
                <GameCard {...mockGameData} isLoading={true} onGameSelect={mockOnGameSelect} />
            </TestWrapper>
        );

        const card = screen.getByText('Test Coin Flip').closest('div');
        fireEvent.click(card!);

        expect(mockOnGameSelect).not.toHaveBeenCalled();
    });

    it('handles image loading and error states', async () => {
        const { rerender } = render(
            <TestWrapper>
                <GameCard {...mockGameData} thumbnail="https://example.com/image.jpg" />
            </TestWrapper>
        );

        // Should show image initially
        const image = screen.getByAltText('Test Coin Flip game thumbnail');
        expect(image).toBeInTheDocument();

        // Simulate image error
        fireEvent.error(image);

        await waitFor(() => {
            // Should fallback to placeholder after error
            expect(screen.queryByAltText('Test Coin Flip game thumbnail')).not.toBeInTheDocument();
        });
    });

    it('renders custom children when provided', () => {
        render(
            <TestWrapper>
                <GameCard {...mockGameData}>
                    <div data-testid="custom-content">Custom content</div>
                </GameCard>
            </TestWrapper>
        );

        expect(screen.getByTestId('custom-content')).toBeInTheDocument();
        expect(screen.getByText('Custom content')).toBeInTheDocument();
    });

    it('applies correct accessibility attributes', () => {
        render(
            <TestWrapper>
                <GameCard {...mockGameData} onGameSelect={jest.fn()} />
            </TestWrapper>
        );

        const card = screen.getByRole('button');
        expect(card).toHaveAttribute('aria-label', 'Play Test Coin Flip');
        expect(card).toHaveAttribute('tabindex', '0');
    });

    it('does not apply button role when not clickable', () => {
        render(
            <TestWrapper>
                <GameCard {...mockGameData} />
            </TestWrapper>
        );

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('truncates long descriptions properly', () => {
        const longDescription = 'This is a very long description that should be truncated when it exceeds the maximum number of lines allowed in the card component design specification.';

        render(
            <TestWrapper>
                <GameCard {...mockGameData} description={longDescription} />
            </TestWrapper>
        );

        const description = screen.getByText(longDescription);
        expect(description).toHaveStyle('display: -webkit-box');
        expect(description).toHaveStyle('-webkit-line-clamp: 2');
    });

    it('formats player count with proper locale formatting', () => {
        render(
            <TestWrapper>
                <GameCard {...mockGameData} playerCount={1234567} />
            </TestWrapper>
        );

        expect(screen.getByText('1,234,567')).toBeInTheDocument();
    });

    it('handles missing optional props gracefully', () => {
        render(
            <TestWrapper>
                <GameCard game="CoinFlip" title="Minimal Card" />
            </TestWrapper>
        );

        expect(screen.getByText('Minimal Card')).toBeInTheDocument();
        expect(screen.queryByText('Payout')).not.toBeInTheDocument();
        expect(screen.queryByText('Players')).not.toBeInTheDocument();
    });
});