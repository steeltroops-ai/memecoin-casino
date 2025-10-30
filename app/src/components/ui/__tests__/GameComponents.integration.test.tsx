/**
 * GameCard and GameGrid Integration Tests
 * Tests for the integration between GameCard and GameGrid components
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { GameCard } from '../GameCard';
import { GameGrid } from '../GameGrid';
import { theme } from '../../../styles/theme';
import { GameType } from '../../../types/memecoin_casino';

// Test wrapper with theme
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>
        {children}
    </ThemeProvider>
);

// Mock game data
const mockGames = [
    {
        game: 'CoinFlip' as GameType,
        title: 'Coin Flip',
        description: 'Classic heads or tails game',
        payout: '1.96x',
        playerCount: 1247,
    },
    {
        game: 'DiceRoll' as GameType,
        title: 'Dice Roll',
        description: 'Roll the dice and predict the outcome',
        payout: 'Up to 6x',
        playerCount: 892,
    },
    {
        game: 'Roulette' as GameType,
        title: 'Roulette',
        description: 'Spin the wheel and bet on numbers',
        payout: 'Up to 36x',
        playerCount: 2156,
    },
];

describe('GameCard and GameGrid Integration', () => {
    it('renders multiple game cards in a grid layout', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    {mockGames.map((game, index) => (
                        <GameCard
                            key={`${game.game}-${index}`}
                            game={game.game}
                            title={game.title}
                            description={game.description}
                            payout={game.payout}
                            playerCount={game.playerCount}
                        />
                    ))}
                </GameGrid>
            </TestWrapper>
        );

        // Check that all games are rendered
        expect(screen.getByText('Coin Flip')).toBeInTheDocument();
        expect(screen.getByText('Dice Roll')).toBeInTheDocument();
        expect(screen.getByText('Roulette')).toBeInTheDocument();

        // Check that descriptions are rendered
        expect(screen.getByText('Classic heads or tails game')).toBeInTheDocument();
        expect(screen.getByText('Roll the dice and predict the outcome')).toBeInTheDocument();
        expect(screen.getByText('Spin the wheel and bet on numbers')).toBeInTheDocument();
    });

    it('handles game selection in a grid', () => {
        const mockOnGameSelect = jest.fn();

        render(
            <TestWrapper>
                <GameGrid>
                    {mockGames.map((game, index) => (
                        <GameCard
                            key={`${game.game}-${index}`}
                            game={game.game}
                            title={game.title}
                            description={game.description}
                            payout={game.payout}
                            playerCount={game.playerCount}
                            onGameSelect={mockOnGameSelect}
                        />
                    ))}
                </GameGrid>
            </TestWrapper>
        );

        // Click on the first game card
        const coinFlipCard = screen.getByText('Coin Flip').closest('[role="button"]');
        if (coinFlipCard) {
            fireEvent.click(coinFlipCard);
            expect(mockOnGameSelect).toHaveBeenCalledWith('CoinFlip');
        }

        // Click on the second game card
        const diceRollCard = screen.getByText('Dice Roll').closest('[role="button"]');
        if (diceRollCard) {
            fireEvent.click(diceRollCard);
            expect(mockOnGameSelect).toHaveBeenCalledWith('DiceRoll');
        }

        expect(mockOnGameSelect).toHaveBeenCalledTimes(2);
    });

    it('applies grid layout styles correctly', () => {
        render(
            <TestWrapper>
                <GameGrid columns={2} gap="1rem">
                    {mockGames.slice(0, 2).map((game, index) => (
                        <GameCard
                            key={`${game.game}-${index}`}
                            game={game.game}
                            title={game.title}
                            description={game.description}
                            payout={game.payout}
                            playerCount={game.playerCount}
                        />
                    ))}
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByText('Coin Flip').closest('div')?.parentElement;
        expect(grid).toHaveStyle('display: grid');
        expect(grid).toHaveStyle('gap: 1rem');
    });

    it('handles empty grid state', () => {
        render(
            <TestWrapper>
                <GameGrid />
            </TestWrapper>
        );

        expect(screen.getByText('No Games Available')).toBeInTheDocument();
        expect(screen.getByText(/There are currently no games to display/)).toBeInTheDocument();
    });

    it('renders cards with different states in grid', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    <GameCard
                        game="CoinFlip"
                        title="Normal Game"
                        description="Normal state"
                        payout="1.96x"
                    />
                    <GameCard
                        game="DiceRoll"
                        title="Active Game"
                        description="Active state"
                        payout="Up to 6x"
                        isActive={true}
                    />
                    <GameCard
                        game="Roulette"
                        title="Loading Game"
                        description="Loading state"
                        payout="Up to 36x"
                        isLoading={true}
                    />
                </GameGrid>
            </TestWrapper>
        );

        expect(screen.getByText('Normal Game')).toBeInTheDocument();
        expect(screen.getByText('Active Game')).toBeInTheDocument();
        expect(screen.getByText('Loading Game')).toBeInTheDocument();
    });

    it('maintains responsive behavior', () => {
        render(
            <TestWrapper>
                <GameGrid
                    columns={{ mobile: 1, tablet: 2, desktop: 3 }}
                    gap={{ mobile: '0.5rem', tablet: '1rem', desktop: '1.5rem' }}
                >
                    {mockGames.map((game, index) => (
                        <GameCard
                            key={`${game.game}-${index}`}
                            game={game.game}
                            title={game.title}
                            description={game.description}
                            payout={game.payout}
                            playerCount={game.playerCount}
                        />
                    ))}
                </GameGrid>
            </TestWrapper>
        );

        // Grid should be rendered with responsive configuration
        const grid = screen.getByText('Coin Flip').closest('div')?.parentElement;
        expect(grid).toHaveStyle('display: grid');
    });

    it('handles auto-fit grid behavior', () => {
        render(
            <TestWrapper>
                <GameGrid
                    autoFit
                    minCardWidth="280px"
                    maxCardWidth="400px"
                >
                    {mockGames.map((game, index) => (
                        <GameCard
                            key={`${game.game}-${index}`}
                            game={game.game}
                            title={game.title}
                            description={game.description}
                            payout={game.payout}
                            playerCount={game.playerCount}
                        />
                    ))}
                </GameGrid>
            </TestWrapper>
        );

        const grid = screen.getByText('Coin Flip').closest('div')?.parentElement;
        expect(grid).toHaveStyle('display: grid');
        expect(grid).toHaveStyle('justify-content: center');
    });

    it('forwards props correctly to cards', () => {
        render(
            <TestWrapper>
                <GameGrid>
                    <GameCard
                        game="CoinFlip"
                        title="Test Game"
                        description="Test description"
                        payout="1.96x"
                        playerCount={1000}
                        data-testid="test-card"
                    />
                </GameGrid>
            </TestWrapper>
        );

        const card = screen.getByTestId('test-card');
        expect(card).toBeInTheDocument();
        expect(screen.getByText('Test Game')).toBeInTheDocument();
        expect(screen.getByText('Test description')).toBeInTheDocument();
        expect(screen.getByText('1.96x')).toBeInTheDocument();
    });
});