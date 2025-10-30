/**
 * GameCard and GameGrid Demo Component
 * Demonstrates the new game card components with Stake-style layout and DJI aesthetics
 */

'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import { GameCard } from './GameCard';
import { GameGrid, GameGridSkeleton } from './GameGrid';
import { GameType } from '../../types/memecoin_casino';

// Demo Container
const DemoContainer = styled.div`
  padding: ${({ theme }) => theme.spacing[8]};
  background: ${({ theme }) => theme.colors.secondary.lightGray};
  min-height: 100vh;
`;

// Demo Section
const DemoSection = styled.section`
  margin-bottom: ${({ theme }) => theme.spacing[12]};
`;

// Section Title
const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.primary.black};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
  text-align: center;
`;

// Section Description
const SectionDescription = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  color: ${({ theme }) => theme.colors.secondary.darkGray};
  text-align: center;
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

// Controls Container
const Controls = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
  justify-content: center;
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  flex-wrap: wrap;
`;

// Control Button
const ControlButton = styled.button<{ $active?: boolean }>`
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[6]};
  border: 1px solid ${({ theme }) => theme.colors.blue.primary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  background: ${({ $active, theme }) =>
        $active ? theme.colors.blue.primary : theme.colors.primary.white};
  color: ${({ $active, theme }) =>
        $active ? theme.colors.primary.white : theme.colors.blue.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  cursor: pointer;
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

  &:hover {
    background: ${({ $active, theme }) =>
        $active ? theme.colors.blue.secondary : theme.colors.blue.primary};
    color: ${({ theme }) => theme.colors.primary.white};
    transform: translateY(-1px);
  }
`;

// Game data for demo
const gameData = [
    {
        game: 'CoinFlip' as GameType,
        title: 'Coin Flip',
        description: 'Classic heads or tails game with 1.96x payout',
        payout: '1.96x',
        playerCount: 1247,
    },
    {
        game: 'DiceRoll' as GameType,
        title: 'Dice Roll',
        description: 'Roll the dice and predict the outcome for variable odds',
        payout: 'Up to 6x',
        playerCount: 892,
    },
    {
        game: 'Roulette' as GameType,
        title: 'Roulette',
        description: 'Spin the wheel and bet on numbers, colors, or patterns',
        payout: 'Up to 36x',
        playerCount: 2156,
    },
    {
        game: 'CoinFlip' as GameType,
        title: 'Speed Flip',
        description: 'Fast-paced coin flipping with rapid rounds',
        payout: '1.98x',
        playerCount: 567,
    },
    {
        game: 'DiceRoll' as GameType,
        title: 'Lucky Dice',
        description: 'Enhanced dice game with bonus multipliers',
        payout: 'Up to 10x',
        playerCount: 334,
    },
    {
        game: 'Roulette' as GameType,
        title: 'European Roulette',
        description: 'Classic European roulette with single zero',
        payout: 'Up to 35x',
        playerCount: 1789,
    },
];

export const GameCardDemo: React.FC = () => {
    const [selectedGame, setSelectedGame] = useState<GameType | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [gridColumns, setGridColumns] = useState<number>(3);
    const [showSkeleton, setShowSkeleton] = useState(false);

    const handleGameSelect = (game: GameType) => {
        setSelectedGame(game);
        console.log('Selected game:', game);
    };

    const toggleLoading = () => {
        setIsLoading(!isLoading);
    };

    const toggleSkeleton = () => {
        setShowSkeleton(!showSkeleton);
    };

    return (
        <DemoContainer>
            {/* Individual Game Cards Demo */}
            <DemoSection>
                <SectionTitle>Individual Game Cards</SectionTitle>
                <SectionDescription>
                    Showcase of individual GameCard components with different states and interactions.
                    Cards feature Stake-style layout with DJI white backgrounds and blue hover effects.
                </SectionDescription>

                <Controls>
                    <ControlButton onClick={toggleLoading} $active={isLoading}>
                        {isLoading ? 'Disable Loading' : 'Enable Loading'}
                    </ControlButton>
                </Controls>

                <GameGrid columns={{ mobile: 1, tablet: 2, desktop: 3 }}>
                    {gameData.slice(0, 3).map((game, index) => (
                        <GameCard
                            key={`${game.game}-${index}`}
                            game={game.game}
                            title={game.title}
                            description={game.description}
                            payout={game.payout}
                            playerCount={game.playerCount}
                            isActive={selectedGame === game.game}
                            isLoading={isLoading}
                            onGameSelect={handleGameSelect}
                        />
                    ))}
                </GameGrid>
            </DemoSection>

            {/* Game Grid Demo */}
            <DemoSection>
                <SectionTitle>Responsive Game Grid</SectionTitle>
                <SectionDescription>
                    Responsive grid layout that adapts to different screen sizes with proper spacing.
                    Grid automatically adjusts columns based on viewport width.
                </SectionDescription>

                <Controls>
                    <ControlButton
                        onClick={() => setGridColumns(2)}
                        $active={gridColumns === 2}
                    >
                        2 Columns
                    </ControlButton>
                    <ControlButton
                        onClick={() => setGridColumns(3)}
                        $active={gridColumns === 3}
                    >
                        3 Columns
                    </ControlButton>
                    <ControlButton
                        onClick={() => setGridColumns(4)}
                        $active={gridColumns === 4}
                    >
                        4 Columns
                    </ControlButton>
                    <ControlButton onClick={toggleSkeleton} $active={showSkeleton}>
                        {showSkeleton ? 'Show Cards' : 'Show Skeleton'}
                    </ControlButton>
                </Controls>

                {showSkeleton ? (
                    <GameGridSkeleton
                        count={6}
                        columns={{ mobile: 1, tablet: 2, desktop: gridColumns }}
                    />
                ) : (
                    <GameGrid columns={{ mobile: 1, tablet: 2, desktop: gridColumns }}>
                        {gameData.map((game, index) => (
                            <GameCard
                                key={`${game.game}-${index}`}
                                game={game.game}
                                title={game.title}
                                description={game.description}
                                payout={game.payout}
                                playerCount={game.playerCount}
                                isActive={selectedGame === game.game}
                                onGameSelect={handleGameSelect}
                            />
                        ))}
                    </GameGrid>
                )}
            </DemoSection>

            {/* Auto-fit Grid Demo */}
            <DemoSection>
                <SectionTitle>Auto-fit Grid Layout</SectionTitle>
                <SectionDescription>
                    Grid with auto-fit behavior that automatically adjusts the number of columns
                    based on available space and minimum card width.
                </SectionDescription>

                <GameGrid
                    autoFit
                    minCardWidth="280px"
                    maxCardWidth="350px"
                    gap={{ mobile: '1rem', tablet: '1.5rem', desktop: '2rem' }}
                >
                    {gameData.slice(0, 4).map((game, index) => (
                        <GameCard
                            key={`autofit-${game.game}-${index}`}
                            game={game.game}
                            title={game.title}
                            description={game.description}
                            payout={game.payout}
                            playerCount={game.playerCount}
                            onGameSelect={handleGameSelect}
                        />
                    ))}
                </GameGrid>
            </DemoSection>

            {/* Card States Demo */}
            <DemoSection>
                <SectionTitle>Card States</SectionTitle>
                <SectionDescription>
                    Different states of GameCard components including active, loading, and disabled states.
                </SectionDescription>

                <GameGrid columns={{ mobile: 1, tablet: 2, desktop: 4 }}>
                    <GameCard
                        game="CoinFlip"
                        title="Normal State"
                        description="Default card state with hover effects"
                        payout="1.96x"
                        playerCount={1247}
                        onGameSelect={handleGameSelect}
                    />

                    <GameCard
                        game="DiceRoll"
                        title="Active State"
                        description="Currently selected game card"
                        payout="Up to 6x"
                        playerCount={892}
                        isActive={true}
                        onGameSelect={handleGameSelect}
                    />

                    <GameCard
                        game="Roulette"
                        title="Loading State"
                        description="Card in loading state with shimmer effect"
                        payout="Up to 36x"
                        playerCount={2156}
                        isLoading={true}
                        onGameSelect={handleGameSelect}
                    />

                    <GameCard
                        game="CoinFlip"
                        title="Disabled State"
                        description="Disabled card that cannot be interacted with"
                        payout="1.96x"
                        playerCount={567}
                        disabled={true}
                        onGameSelect={handleGameSelect}
                    />
                </GameGrid>
            </DemoSection>

            {/* Empty Grid Demo */}
            <DemoSection>
                <SectionTitle>Empty State</SectionTitle>
                <SectionDescription>
                    Grid component with no children shows an empty state message.
                </SectionDescription>

                <GameGrid>
                    {/* No children - will show empty state */}
                </GameGrid>
            </DemoSection>
        </DemoContainer>
    );
};

export default GameCardDemo;