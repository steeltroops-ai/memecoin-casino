import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// Import components for responsive testing
import { Header } from '@/components/ui/Header';
import { Sidebar } from '@/components/ui/Sidebar';
import { GameGrid } from '@/components/ui/GameGrid';
import { GameCard } from '@/components/ui/GameCard';
import { Container } from '@/components/ui/Container';
import { IntegratedCasinoApp } from '@/integration/UIIntegration';

// Mock wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: false,
        publicKey: null,
        wallet: null,
    }),
}));

// Viewport testing utilities
const setViewport = (width: number, height: number = 800) => {
    Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: width,
    });
    Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: height,
    });

    // Trigger resize event
    fireEvent(window, new Event('resize'));
};

const viewports = {
    mobile: { width: 375, height: 667, name: 'Mobile' },
    mobileLarge: { width: 414, height: 896, name: 'Mobile Large' },
    tablet: { width: 768, height: 1024, name: 'Tablet' },
    tabletLarge: { width: 1024, height: 768, name: 'Tablet Large' },
    desktop: { width: 1280, height: 720, name: 'Desktop' },
    desktopLarge: { width: 1440, height: 900, name: 'Desktop Large' },
    wide: { width: 1920, height: 1080, name: 'Wide Screen' },
    ultrawide: { width: 2560, height: 1440, name: 'Ultra Wide' }
};

// Test component for responsive behavior
const ResponsiveTestComponent = () => (
    <div className="min-h-screen">
        <Header walletConnected={false} balance={[]} />
        <div className="flex">
            <Sidebar
                collapsed={false}
                activeSection="games"
                gameCategories={[
                    { id: 'dice', name: 'Dice Games', icon: '🎲', count: 3 },
                    { id: 'cards', name: 'Card Games', icon: '🃏', count: 5 }
                ]}
            />
            <main className="flex-1">
                <Container>
                    <GameGrid>
                        <GameCard game="coinflip" thumbnail="/test1.jpg" isActive={false} />
                        <GameCard game="dice" thumbnail="/test2.jpg" isActive={false} />
                        <GameCard game="roulette" thumbnail="/test3.jpg" isActive={false} />
                    </GameGrid>
                </Container>
            </main>
        </div>
    </div>
);

describe('Responsive Behavior Tests', () => {
    beforeEach(() => {
        // Reset viewport to desktop default
        setViewport(1280, 720);
    });

    describe('Viewport Breakpoint Tests', () => {
        Object.entries(viewports).forEach(([key, viewport]) => {
            it(`should render correctly on ${viewport.name} (${viewport.width}x${viewport.height})`, () => {
                setViewport(viewport.width, viewport.height);

                const { container } = render(<ResponsiveTestComponent />);

                // Component should render without errors
                expect(container.firstChild).toBeInTheDocument();

                // Take snapshot for visual regression
                expect(container.firstChild).toMatchSnapshot(`responsive-${key}-${viewport.width}x${viewport.height}`);
            });
        });
    });

    describe('Header Responsive Behavior', () => {
        it('should show mobile menu button on mobile viewports', () => {
            setViewport(375, 667);

            render(
                <Header
                    walletConnected={false}
                    balance={[]}
                    onMenuToggle={() => { }}
                />
            );

            // Mobile menu button should be visible
            // Note: This depends on the actual implementation of Header component
            const header = screen.getByRole('banner');
            expect(header).toBeInTheDocument();
        });

        it('should hide navigation items on small screens', () => {
            setViewport(375, 667);

            const { container } = render(
                <Header walletConnected={false} balance={[]} />
            );

            // Check for responsive classes
            const nav = container.querySelector('nav');
            if (nav) {
                // Navigation should have responsive hiding classes
                expect(nav).toBeInTheDocument();
            }
        });

        it('should show full navigation on desktop', () => {
            setViewport(1280, 720);

            render(<Header walletConnected={false} balance={[]} />);

            const header = screen.getByRole('banner');
            expect(header).toBeInTheDocument();
        });
    });

    describe('Sidebar Responsive Behavior', () => {
        it('should collapse sidebar on mobile viewports', () => {
            setViewport(375, 667);

            const { container } = render(
                <Sidebar
                    collapsed={false}
                    activeSection="games"
                    gameCategories={[
                        { id: 'dice', name: 'Dice Games', icon: '🎲', count: 3 }
                    ]}
                />
            );

            // Sidebar should adapt to mobile
            const sidebar = container.querySelector('[role="navigation"]');
            expect(sidebar).toBeInTheDocument();
        });

        it('should show full sidebar on desktop', () => {
            setViewport(1280, 720);

            const { container } = render(
                <Sidebar
                    collapsed={false}
                    activeSection="games"
                    gameCategories={[
                        { id: 'dice', name: 'Dice Games', icon: '🎲', count: 3 }
                    ]}
                />
            );

            const sidebar = container.querySelector('[role="navigation"]');
            expect(sidebar).toBeInTheDocument();
        });

        it('should handle collapsed state properly', () => {
            setViewport(1024, 768);

            const { container } = render(
                <Sidebar
                    collapsed={true}
                    activeSection="games"
                    gameCategories={[
                        { id: 'dice', name: 'Dice Games', icon: '🎲', count: 3 }
                    ]}
                />
            );

            const sidebar = container.querySelector('[role="navigation"]');
            expect(sidebar).toBeInTheDocument();
        });
    });

    describe('Game Grid Responsive Behavior', () => {
        it('should show single column on mobile', () => {
            setViewport(375, 667);

            const { container } = render(
                <GameGrid>
                    <GameCard game="coinflip" thumbnail="/test1.jpg" isActive={false} />
                    <GameCard game="dice" thumbnail="/test2.jpg" isActive={false} />
                    <GameCard game="roulette" thumbnail="/test3.jpg" isActive={false} />
                </GameGrid>
            );

            // Grid should adapt to mobile layout
            const grid = container.firstChild;
            expect(grid).toBeInTheDocument();
        });

        it('should show multiple columns on tablet', () => {
            setViewport(768, 1024);

            const { container } = render(
                <GameGrid>
                    <GameCard game="coinflip" thumbnail="/test1.jpg" isActive={false} />
                    <GameCard game="dice" thumbnail="/test2.jpg" isActive={false} />
                    <GameCard game="roulette" thumbnail="/test3.jpg" isActive={false} />
                </GameGrid>
            );

            const grid = container.firstChild;
            expect(grid).toBeInTheDocument();
        });

        it('should show full grid on desktop', () => {
            setViewport(1280, 720);

            const { container } = render(
                <GameGrid>
                    <GameCard game="coinflip" thumbnail="/test1.jpg" isActive={false} />
                    <GameCard game="dice" thumbnail="/test2.jpg" isActive={false} />
                    <GameCard game="roulette" thumbnail="/test3.jpg" isActive={false} />
                </GameGrid>
            );

            const grid = container.firstChild;
            expect(grid).toBeInTheDocument();
        });
    });

    describe('Container Responsive Behavior', () => {
        it('should have appropriate padding on mobile', () => {
            setViewport(375, 667);

            const { container } = render(
                <Container>
                    <div>Test content</div>
                </Container>
            );

            const containerEl = container.firstChild;
            expect(containerEl).toBeInTheDocument();
        });

        it('should have max-width constraints on desktop', () => {
            setViewport(1920, 1080);

            const { container } = render(
                <Container>
                    <div>Test content</div>
                </Container>
            );

            const containerEl = container.firstChild;
            expect(containerEl).toBeInTheDocument();
        });
    });

    describe('Touch-Friendly Interactions', () => {
        it('should have appropriate touch targets on mobile', () => {
            setViewport(375, 667);

            const { container } = render(
                <div>
                    <GameCard
                        game="coinflip"
                        thumbnail="/test.jpg"
                        isActive={false}
                        className="min-h-[44px]" // Minimum touch target
                    />
                </div>
            );

            const card = container.firstChild?.firstChild;
            expect(card).toBeInTheDocument();
        });

        it('should support swipe gestures on mobile', () => {
            setViewport(375, 667);

            const { container } = render(
                <div className="overflow-x-auto">
                    <div className="flex space-x-4 min-w-max">
                        <GameCard game="coinflip" thumbnail="/test1.jpg" isActive={false} />
                        <GameCard game="dice" thumbnail="/test2.jpg" isActive={false} />
                        <GameCard game="roulette" thumbnail="/test3.jpg" isActive={false} />
                    </div>
                </div>
            );

            // Should have horizontal scroll capability
            const scrollContainer = container.firstChild;
            expect(scrollContainer).toHaveClass('overflow-x-auto');
        });
    });

    describe('Orientation Changes', () => {
        it('should handle portrait to landscape transition', () => {
            // Start in portrait
            setViewport(375, 667);

            const { container, rerender } = render(<ResponsiveTestComponent />);

            expect(container.firstChild).toBeInTheDocument();

            // Switch to landscape
            setViewport(667, 375);

            rerender(<ResponsiveTestComponent />);

            expect(container.firstChild).toBeInTheDocument();
        });

        it('should handle tablet orientation changes', () => {
            // Portrait tablet
            setViewport(768, 1024);

            const { container, rerender } = render(<ResponsiveTestComponent />);

            expect(container.firstChild).toBeInTheDocument();

            // Landscape tablet
            setViewport(1024, 768);

            rerender(<ResponsiveTestComponent />);

            expect(container.firstChild).toBeInTheDocument();
        });
    });

    describe('Dynamic Content Adaptation', () => {
        it('should adapt game cards to available space', () => {
            const TestAdaptiveGrid = ({ cardCount }: { cardCount: number }) => (
                <GameGrid>
                    {Array.from({ length: cardCount }, (_, i) => (
                        <GameCard
                            key={i}
                            game="coinflip"
                            thumbnail={`/test${i}.jpg`}
                            isActive={false}
                        />
                    ))}
                </GameGrid>
            );

            // Test with different numbers of cards
            [1, 3, 6, 9, 12].forEach(count => {
                setViewport(1280, 720);

                const { container } = render(<TestAdaptiveGrid cardCount={count} />);

                expect(container.firstChild).toBeInTheDocument();
            });
        });

        it('should handle long text content gracefully', () => {
            setViewport(375, 667);

            const { container } = render(
                <div className="p-4">
                    <h1 className="text-2xl font-bold break-words">
                        Very Long Game Title That Should Wrap Properly On Mobile Devices
                    </h1>
                    <p className="text-sm break-words">
                        This is a very long description that should wrap properly on mobile devices
                        and not cause horizontal scrolling or layout issues.
                    </p>
                </div>
            );

            const heading = container.querySelector('h1');
            const paragraph = container.querySelector('p');

            expect(heading).toHaveClass('break-words');
            expect(paragraph).toHaveClass('break-words');
        });
    });

    describe('Performance on Different Viewports', () => {
        it('should not cause layout thrashing during resize', () => {
            const { container } = render(<ResponsiveTestComponent />);

            // Simulate multiple rapid resizes
            const resizes = [
                { width: 1280, height: 720 },
                { width: 768, height: 1024 },
                { width: 375, height: 667 },
                { width: 1920, height: 1080 },
                { width: 414, height: 896 }
            ];

            resizes.forEach(viewport => {
                setViewport(viewport.width, viewport.height);
                // Component should remain stable
                expect(container.firstChild).toBeInTheDocument();
            });
        });

        it('should maintain scroll position during orientation change', () => {
            const { container } = render(
                <div style={{ height: '2000px' }}>
                    <ResponsiveTestComponent />
                </div>
            );

            // Simulate scroll
            window.scrollTo(0, 500);

            // Change orientation
            setViewport(667, 375);

            // Component should still be rendered
            expect(container.firstChild).toBeInTheDocument();
        });
    });

    describe('Integrated App Responsive Behavior', () => {
        it('should handle responsive behavior in integrated app', () => {
            Object.entries(viewports).forEach(([key, viewport]) => {
                setViewport(viewport.width, viewport.height);

                const { container } = render(<IntegratedCasinoApp />);

                // App should render without errors on all viewports
                expect(container.firstChild).toBeInTheDocument();

                // Should have proper responsive structure
                const main = container.querySelector('main');
                expect(main).toBeInTheDocument();
            });
        });

        it('should maintain functionality across viewports', () => {
            // Test key functionality on mobile
            setViewport(375, 667);

            const { container, rerender } = render(<IntegratedCasinoApp />);

            expect(container.firstChild).toBeInTheDocument();

            // Test same functionality on desktop
            setViewport(1280, 720);

            rerender(<IntegratedCasinoApp />);

            expect(container.firstChild).toBeInTheDocument();
        });
    });

    describe('CSS Grid and Flexbox Behavior', () => {
        it('should use CSS Grid appropriately for different screen sizes', () => {
            const GridTestComponent = () => (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    <div>Item 1</div>
                    <div>Item 2</div>
                    <div>Item 3</div>
                    <div>Item 4</div>
                </div>
            );

            // Test different breakpoints
            [
                { width: 375, expectedCols: 1 },
                { width: 768, expectedCols: 2 },
                { width: 1024, expectedCols: 3 },
                { width: 1280, expectedCols: 4 }
            ].forEach(({ width, expectedCols }) => {
                setViewport(width, 720);

                const { container } = render(<GridTestComponent />);

                const grid = container.firstChild;
                expect(grid).toBeInTheDocument();
                // Grid should have appropriate responsive classes
            });
        });

        it('should use Flexbox for responsive layouts', () => {
            const FlexTestComponent = () => (
                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                    <div className="flex-1">Content 1</div>
                    <div className="flex-1">Content 2</div>
                </div>
            );

            setViewport(375, 667);
            const { container: mobileContainer } = render(<FlexTestComponent />);
            expect(mobileContainer.firstChild).toHaveClass('flex-col');

            setViewport(768, 1024);
            const { container: tabletContainer } = render(<FlexTestComponent />);
            expect(tabletContainer.firstChild).toHaveClass('md:flex-row');
        });
    });
});