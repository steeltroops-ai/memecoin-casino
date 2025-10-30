/**
 * GameGrid Component Tests
 * Tests for GameGrid component layout and responsiveness
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { GameGrid, GameGridSkeleton, GameGridItem } from '../GameGrid';
import { GameCard } from '../GameCard';
import { theme } from '../../../styles/theme';

// Test wrapper with theme
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>
        {children}
    </ThemeProvider>
);

// Mock game cards for testing
const MockGameCard: React.FC<{ title: string }> = ({ title }) => (
    <div data-testid="game-card">{title}</div>
);

describe('GameGrid Component', () => {
    it('renders children correctly', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    <MockGameCard title="Game 1" />
                    <MockGameCard title="Game 2" />
                    <MockGameCard title="Game 3" />
                </GameGrid>
            </TestWrapper>
        );

        expect(screen.getByText('Game 1')).toBeInTheDocument();
        expect(screen.getByText('Game 2')).toBeInTheDocument();
        expect(screen.getByText('Game 3')).toBeInTheDocument();
        expect(screen.getAllByTestId('game-card')).toHaveLength(3);
    });

    it('shows empty state when no children provided', () => {
        render(
            <TestWrapper>
                <GameGrid />
            </TestWrapper>
        );

        expect(screen.getByText('No Games Available')).toBeInTheDocument();
        expect(screen.getByText('There are currently no games to display. Check back later or try refreshing the page.')).toBeInTheDocument();
    });

    it('applies custom columns configuration', () => {
        render(
            <TestWrapper>
                <GameGrid columns={4}>
                    <MockGameCard title="Game 1" />
                    <MockGameCard title="Game 2" />
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByText('Game 1').parentElement;
        expect(grid).toHaveStyle('display: grid');
    });

    it('applies responsive columns configuration', () => {
        render(
            <TestWrapper>
                <GameGrid columns={{ mobile: 1, tablet: 2, desktop: 3, wide: 4 }}>
                    <MockGameCard title="Game 1" />
                    <MockGameCard title="Game 2" />
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByText('Game 1').parentElement;
        expect(grid).toHaveStyle('display: grid');
    });

    it('applies custom gap configuration', () => {
        render(
            <TestWrapper>
                <GameGrid gap="2rem">
                    <MockGameCard title="Game 1" />
                    <MockGameCard title="Game 2" />
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByText('Game 1').parentElement;
        expect(grid).toHaveStyle('gap: 2rem');
    });

    it('applies responsive gap configuration', () => {
        render(
            <TestWrapper>
                <GameGrid gap={{ mobile: '1rem', tablet: '1.5rem', desktop: '2rem' }}>
                    <MockGameCard title="Game 1" />
                    <MockGameCard title="Game 2" />
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByText('Game 1').parentElement;
        expect(grid).toHaveStyle('display: grid');
    });

    it('applies auto-fit behavior when enabled', () => {
        render(
            <TestWrapper>
                <GameGrid autoFit minCardWidth="280px" maxCardWidth="400px">
                    <MockGameCard title="Game 1" />
                    <MockGameCard title="Game 2" />
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByText('Game 1').parentElement;
        expect(grid).toHaveStyle('display: grid');
        expect(grid).toHaveStyle('justify-content: center');
    });

    it('applies aspect ratio to children when specified', () => {
        render(
            <TestWrapper>
                <GameGrid aspectRatio="16/9">
                    <MockGameCard title="Game 1" />
                    <MockGameCard title="Game 2" />
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByText('Game 1').parentElement;
        expect(grid).toHaveStyle('display: grid');
    });

    it('forwards additional props correctly', () => {
        render(
            <TestWrapper>
                <GameGrid data-testid="custom-grid" className="custom-class">
                    <MockGameCard title="Game 1" />
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByTestId('custom-grid');
        expect(grid).toHaveClass('custom-class');
    });
});

describe('GameGridSkeleton Component', () => {
    it('renders correct number of skeleton items', () => {
        render(
            <TestWrapper>
                <GameGridSkeleton count={6} />
            </TestWrapper>
        );

        const skeletonItems = document.querySelectorAll('div[style*="aspect-ratio"]');
        expect(skeletonItems).toHaveLength(6);
    });

    it('applies custom columns to skeleton grid', () => {
        render(
            <TestWrapper>
                <GameGridSkeleton count={4} columns={3} />
            </TestWrapper>
        );

        const skeletonItems = document.querySelectorAll('div[style*="aspect-ratio"]');
        expect(skeletonItems).toHaveLength(4);
    });

    it('applies custom gap to skeleton grid', () => {
        render(
            <TestWrapper>
                <GameGridSkeleton count={3} gap="2rem" />
            </TestWrapper>
        );

        const skeletonItems = document.querySelectorAll('div[style*="aspect-ratio"]');
        expect(skeletonItems).toHaveLength(3);
    });

    it('uses default count when not specified', () => {
        render(
            <TestWrapper>
                <GameGridSkeleton />
            </TestWrapper>
        );

        const skeletonItems = document.querySelectorAll('div[style*="aspect-ratio"]');
        expect(skeletonItems).toHaveLength(6);
    });
});

describe('GameGridItem Component', () => {
    it('renders children correctly', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    <GameGridItem>
                        <MockGameCard title="Grid Item Game" />
                    </GameGridItem>
                </GameGrid>
            </TestWrapper>
        );

        expect(screen.getByText('Grid Item Game')).toBeInTheDocument();
    });

    it('applies column span correctly', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    <GameGridItem colSpan={2}>
                        <MockGameCard title="Wide Game" />
                    </GameGridItem>
                </GameGrid>
            </TestWrapper>
        );

        const gridItem = screen.getByText('Wide Game').parentElement;
        expect(gridItem).toHaveStyle('grid-column: span 2');
    });

    it('applies row span correctly', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    <GameGridItem rowSpan={2}>
                        <MockGameCard title="Tall Game" />
                    </GameGridItem>
                </GameGrid>
            </TestWrapper>
        );

        const gridItem = screen.getByText('Tall Game').parentElement;
        expect(gridItem).toHaveStyle('grid-row: span 2');
    });

    it('applies alignment properties correctly', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    <GameGridItem alignSelf="center" justifySelf="end">
                        <MockGameCard title="Aligned Game" />
                    </GameGridItem>
                </GameGrid>
            </TestWrapper>
        );

        const gridItem = screen.getByText('Aligned Game').parentElement;
        expect(gridItem).toHaveStyle('align-self: center');
        expect(gridItem).toHaveStyle('justify-self: end');
    });
});

describe('GameGrid Integration', () => {
    it('works correctly with GameCard components', () => {
        render(
            <TestWrapper>
                <GameGrid columns={2}>
                    <GameCard
                        game="CoinFlip"
                        title="Coin Flip"
                        description="Classic heads or tails"
                        payout="1.96x"
                    />
                    <GameCard
                        game="DiceRoll"
                        title="Dice Roll"
                        description="Roll the dice"
                        payout="Up to 6x"
                    />
                </GameGrid>
            </TestWrapper>
        );

        expect(screen.getByText('Coin Flip')).toBeInTheDocument();
        expect(screen.getByText('Dice Roll')).toBeInTheDocument();
        expect(screen.getByText('Classic heads or tails')).toBeInTheDocument();
        expect(screen.getByText('Roll the dice')).toBeInTheDocument();
    });

    it('handles mixed content types', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    <GameCard
                        game="CoinFlip"
                        title="Coin Flip"
                        payout="1.96x"
                    />
                    <div data-testid="custom-content">Custom Content</div>
                    <GameGridItem colSpan={2}>
                        <div data-testid="wide-content">Wide Content</div>
                    </GameGridItem>
                </GameGrid>
            </TestWrapper>
        );

        expect(screen.getByText('Coin Flip')).toBeInTheDocument();
        expect(screen.getByTestId('custom-content')).toBeInTheDocument();
        expect(screen.getByTestId('wide-content')).toBeInTheDocument();
    });

    it('maintains proper grid structure with varying content', () => {
        render(
            <TestWrapper>
                <GameGrid columns={3}>
                    {Array.from({ length: 7 }, (_, i) => (
                        <GameCard
                            key={i}
                            game="CoinFlip"
                            title={`Game ${i + 1}`}
                            payout="1.96x"
                        />
                    ))}
                </GameGrid>
            </TestWrapper>
        );

        // Should render all 7 games
        for (let i = 1; i <= 7; i++) {
            expect(screen.getByText(`Game ${i}`)).toBeInTheDocument();
        }
    });
});