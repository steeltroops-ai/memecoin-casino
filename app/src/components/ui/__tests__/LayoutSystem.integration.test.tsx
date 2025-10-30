import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import {
    Grid,
    GridItem,
    Flex,
    FlexItem,
    Container,
    Typography,
    Row,
    Column
} from '../index';

// Mock theme for testing
const mockTheme = {};

const renderWithTheme = (component: React.ReactElement) => {
    return render(
        <ThemeProvider theme={mockTheme}>
            {component}
        </ThemeProvider>
    );
};

describe('Layout System Integration', () => {
    beforeAll(() => {
        // Mock window.matchMedia for responsive testing
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: jest.fn().mockImplementation(query => ({
                matches: false,
                media: query,
                onchange: null,
                addListener: jest.fn(),
                removeListener: jest.fn(),
                addEventListener: jest.fn(),
                removeEventListener: jest.fn(),
                dispatchEvent: jest.fn(),
            })),
        });
    });

    it('renders a complete responsive layout with all components', () => {
        renderWithTheme(
            <Container size="lg">
                <Typography variant="h1" gutterBottom>
                    Casino Dashboard
                </Typography>

                <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} gap="1.5rem">
                    <GridItem colSpan={{ mobile: 1, desktop: 2 }}>
                        <Column gap="1rem">
                            <Typography variant="h2">Game Statistics</Typography>
                            <Flex justifyContent="space-between" alignItems="center">
                                <Typography variant="body1">Total Games Played:</Typography>
                                <Typography variant="h4" weight="bold" color="accent">
                                    1,234
                                </Typography>
                            </Flex>
                            <Flex justifyContent="space-between" alignItems="center">
                                <Typography variant="body1">Total Winnings:</Typography>
                                <Typography variant="h4" weight="bold" color="success">
                                    $5,678
                                </Typography>
                            </Flex>
                        </Column>
                    </GridItem>

                    <GridItem>
                        <Column gap="1rem">
                            <Typography variant="h3">Quick Actions</Typography>
                            <Row gap="0.5rem">
                                <FlexItem flex="1">
                                    <Typography variant="body2" align="center">
                                        Play Dice
                                    </Typography>
                                </FlexItem>
                                <FlexItem flex="1">
                                    <Typography variant="body2" align="center">
                                        Roulette
                                    </Typography>
                                </FlexItem>
                            </Row>
                        </Column>
                    </GridItem>

                    <GridItem colSpan={{ mobile: 1, tablet: 2, desktop: 3 }}>
                        <Typography variant="h3" gutterBottom>
                            Recent Activity
                        </Typography>
                        <Grid columns={{ mobile: 1, tablet: 2 }} gap="1rem">
                            <GridItem>
                                <Typography variant="body1">Last Game: Coin Flip</Typography>
                                <Typography variant="caption" color="secondary">
                                    2 minutes ago
                                </Typography>
                            </GridItem>
                            <GridItem>
                                <Typography variant="body1">Result: Win</Typography>
                                <Typography variant="caption" color="success">
                                    +$50
                                </Typography>
                            </GridItem>
                        </Grid>
                    </GridItem>
                </Grid>
            </Container>
        );

        // Verify all content is rendered
        expect(screen.getByText('Casino Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Game Statistics')).toBeInTheDocument();
        expect(screen.getByText('Total Games Played:')).toBeInTheDocument();
        expect(screen.getByText('1,234')).toBeInTheDocument();
        expect(screen.getByText('Total Winnings:')).toBeInTheDocument();
        expect(screen.getByText('$5,678')).toBeInTheDocument();
        expect(screen.getByText('Quick Actions')).toBeInTheDocument();
        expect(screen.getByText('Play Dice')).toBeInTheDocument();
        expect(screen.getByText('Roulette')).toBeInTheDocument();
        expect(screen.getByText('Recent Activity')).toBeInTheDocument();
        expect(screen.getByText('Last Game: Coin Flip')).toBeInTheDocument();
        expect(screen.getByText('2 minutes ago')).toBeInTheDocument();
        expect(screen.getByText('Result: Win')).toBeInTheDocument();
        expect(screen.getByText('+$50')).toBeInTheDocument();
    });

    it('renders a responsive game card layout', () => {
        renderWithTheme(
            <Container size="xl" padding={{ mobile: '1rem', desktop: '2rem' }}>
                <Typography variant="display1" align="center" gutterBottom>
                    Available Games
                </Typography>

                <Grid
                    columns={{ mobile: 1, tablet: 2, desktop: 3, wide: 4 }}
                    gap={{ mobile: '1rem', desktop: '1.5rem' }}
                >
                    {['Coin Flip', 'Dice Roll', 'Roulette', 'Blackjack'].map((game, index) => (
                        <GridItem key={game}>
                            <Column gap="0.75rem" alignItems="center">
                                <Typography variant="h4" weight="semibold">
                                    {game}
                                </Typography>
                                <Typography variant="body2" color="secondary" align="center">
                                    Test your luck with {game.toLowerCase()}
                                </Typography>
                                <Row gap="0.5rem" justifyContent="center">
                                    <Typography variant="caption" color="info">
                                        Min: $1
                                    </Typography>
                                    <Typography variant="caption" color="warning">
                                        Max: $1000
                                    </Typography>
                                </Row>
                            </Column>
                        </GridItem>
                    ))}
                </Grid>
            </Container>
        );

        // Verify game cards are rendered
        expect(screen.getByText('Available Games')).toBeInTheDocument();
        expect(screen.getByText('Coin Flip')).toBeInTheDocument();
        expect(screen.getByText('Dice Roll')).toBeInTheDocument();
        expect(screen.getByText('Roulette')).toBeInTheDocument();
        expect(screen.getByText('Blackjack')).toBeInTheDocument();
        expect(screen.getAllByText(/Test your luck with/)).toHaveLength(4);
        expect(screen.getAllByText('Min: $1')).toHaveLength(4);
        expect(screen.getAllByText('Max: $1000')).toHaveLength(4);
    });

    it('renders a complex betting interface layout', () => {
        renderWithTheme(
            <Container size="md">
                <Column gap="2rem">
                    <Typography variant="h2" align="center">
                        Place Your Bet
                    </Typography>

                    <Row gap="1rem" alignItems="stretch">
                        <FlexItem flex="2">
                            <Column gap="1rem">
                                <Typography variant="h4">Bet Amount</Typography>
                                <Row gap="0.5rem">
                                    <FlexItem flex="1">
                                        <Typography variant="body2" align="center">
                                            $10
                                        </Typography>
                                    </FlexItem>
                                    <FlexItem flex="1">
                                        <Typography variant="body2" align="center">
                                            $25
                                        </Typography>
                                    </FlexItem>
                                    <FlexItem flex="1">
                                        <Typography variant="body2" align="center">
                                            $50
                                        </Typography>
                                    </FlexItem>
                                    <FlexItem flex="1">
                                        <Typography variant="body2" align="center">
                                            MAX
                                        </Typography>
                                    </FlexItem>
                                </Row>
                            </Column>
                        </FlexItem>

                        <FlexItem flex="1">
                            <Column gap="1rem" alignItems="center">
                                <Typography variant="h4">Balance</Typography>
                                <Typography variant="h3" color="accent" weight="bold">
                                    $1,250.00
                                </Typography>
                            </Column>
                        </FlexItem>
                    </Row>

                    <Grid columns={2} gap="1rem">
                        <GridItem>
                            <Typography variant="body1" align="center">
                                Potential Win: $100
                            </Typography>
                        </GridItem>
                        <GridItem>
                            <Typography variant="body1" align="center">
                                Odds: 2:1
                            </Typography>
                        </GridItem>
                    </Grid>

                    <Typography variant="h3" align="center" color="success">
                        PLACE BET
                    </Typography>
                </Column>
            </Container>
        );

        // Verify betting interface elements
        expect(screen.getByText('Place Your Bet')).toBeInTheDocument();
        expect(screen.getByText('Bet Amount')).toBeInTheDocument();
        expect(screen.getByText('$10')).toBeInTheDocument();
        expect(screen.getByText('$25')).toBeInTheDocument();
        expect(screen.getByText('$50')).toBeInTheDocument();
        expect(screen.getByText('MAX')).toBeInTheDocument();
        expect(screen.getByText('Balance')).toBeInTheDocument();
        expect(screen.getByText('$1,250.00')).toBeInTheDocument();
        expect(screen.getByText('Potential Win: $100')).toBeInTheDocument();
        expect(screen.getByText('Odds: 2:1')).toBeInTheDocument();
        expect(screen.getByText('PLACE BET')).toBeInTheDocument();
    });

    it('handles nested responsive layouts correctly', () => {
        renderWithTheme(
            <Container fluid>
                <Grid columns={{ mobile: 1, desktop: 2 }} gap="2rem">
                    <GridItem>
                        <Container size="sm" padding={{ mobile: '1rem', tablet: '1.5rem' }}>
                            <Column gap="1rem">
                                <Typography variant="h3">Left Panel</Typography>
                                <Flex
                                    direction={{ mobile: 'column', tablet: 'row' }}
                                    gap="0.5rem"
                                >
                                    <FlexItem flex="1">
                                        <Typography variant="body2">Item 1</Typography>
                                    </FlexItem>
                                    <FlexItem flex="1">
                                        <Typography variant="body2">Item 2</Typography>
                                    </FlexItem>
                                </Flex>
                            </Column>
                        </Container>
                    </GridItem>

                    <GridItem>
                        <Container size="sm" padding={{ mobile: '1rem', tablet: '1.5rem' }}>
                            <Column gap="1rem">
                                <Typography variant="h3">Right Panel</Typography>
                                <Grid columns={{ mobile: 1, tablet: 2 }} gap="0.5rem">
                                    <GridItem>
                                        <Typography variant="body2">Grid Item A</Typography>
                                    </GridItem>
                                    <GridItem>
                                        <Typography variant="body2">Grid Item B</Typography>
                                    </GridItem>
                                </Grid>
                            </Column>
                        </Container>
                    </GridItem>
                </Grid>
            </Container>
        );

        // Verify nested layout content
        expect(screen.getByText('Left Panel')).toBeInTheDocument();
        expect(screen.getByText('Right Panel')).toBeInTheDocument();
        expect(screen.getByText('Item 1')).toBeInTheDocument();
        expect(screen.getByText('Item 2')).toBeInTheDocument();
        expect(screen.getByText('Grid Item A')).toBeInTheDocument();
        expect(screen.getByText('Grid Item B')).toBeInTheDocument();
    });
});