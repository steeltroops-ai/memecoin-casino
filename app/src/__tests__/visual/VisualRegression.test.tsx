import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Import all UI components for visual testing
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GameCard } from '@/components/ui/GameCard';
import { Header } from '@/components/ui/Header';
import { Sidebar } from '@/components/ui/Sidebar';
import { Input } from '@/components/ui/Input';

// Mock wallet adapter for consistent testing
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: false,
        publicKey: null,
        wallet: null,
    }),
}));

// Visual regression test utilities
const createVisualTest = (componentName: string, component: React.ReactElement) => {
    return () => {
        const { container } = render(component);

        // Check if component renders without crashing
        expect(container.firstChild).toBeInTheDocument();

        // Take a snapshot for visual regression
        expect(container.firstChild).toMatchSnapshot(`${componentName}-visual-snapshot`);

        // Check for accessibility violations
        const element = container.firstChild as HTMLElement;
        if (element) {
            // Basic accessibility checks
            const interactiveElements = element.querySelectorAll('button, input, select, textarea, a[href]');
            interactiveElements.forEach(el => {
                // Check for proper ARIA attributes or text content
                const hasAccessibleName =
                    el.getAttribute('aria-label') ||
                    el.getAttribute('aria-labelledby') ||
                    el.textContent?.trim();

                if (!hasAccessibleName) {
                    console.warn(`Interactive element without accessible name:`, el);
                }
            });
        }
    };
};

describe('Visual Regression Tests', () => {
    describe('Button Component Variants', () => {
        it('renders primary button correctly', createVisualTest('button-primary',
            <Button variant="primary">Primary Button</Button>
        ));

        it('renders secondary button correctly', createVisualTest('button-secondary',
            <Button variant="secondary">Secondary Button</Button>
        ));

        it('renders ghost button correctly', createVisualTest('button-ghost',
            <Button variant="ghost">Ghost Button</Button>
        ));

        it('renders disabled button correctly', createVisualTest('button-disabled',
            <Button variant="primary" disabled>Disabled Button</Button>
        ));

        it('renders loading button correctly', createVisualTest('button-loading',
            <Button variant="primary" loading>Loading Button</Button>
        ));

        it('renders button sizes correctly', () => {
            const { container } = render(
                <div className="space-y-4">
                    <Button size="sm">Small Button</Button>
                    <Button size="md">Medium Button</Button>
                    <Button size="lg">Large Button</Button>
                </div>
            );

            expect(container.firstChild).toMatchSnapshot('button-sizes-visual-snapshot');
        });
    });

    describe('Card Component Variants', () => {
        it('renders basic card correctly', createVisualTest('card-basic',
            <Card>
                <h3>Card Title</h3>
                <p>Card content goes here</p>
            </Card>
        ));

        it('renders elevated card correctly', createVisualTest('card-elevated',
            <Card elevated>
                <h3>Elevated Card</h3>
                <p>This card has elevation</p>
            </Card>
        ));

        it('renders card with padding variants', () => {
            const { container } = render(
                <div className="space-y-4">
                    <Card padding="sm">Small padding card</Card>
                    <Card padding="md">Medium padding card</Card>
                    <Card padding="lg">Large padding card</Card>
                </div>
            );

            expect(container.firstChild).toMatchSnapshot('card-padding-variants-visual-snapshot');
        });
    });

    describe('GameCard Component', () => {
        const mockGame = {
            id: 'coinflip',
            name: 'Coin Flip',
            thumbnail: '/images/coinflip.jpg',
            playerCount: 1247
        };

        it('renders game card correctly', createVisualTest('gamecard-default',
            <GameCard
                game="coinflip"
                thumbnail="/images/coinflip.jpg"
                isActive={false}
                playerCount={1247}
            />
        ));

        it('renders active game card correctly', createVisualTest('gamecard-active',
            <GameCard
                game="coinflip"
                thumbnail="/images/coinflip.jpg"
                isActive={true}
                playerCount={1247}
            />
        ));

        it('renders game card without player count', createVisualTest('gamecard-no-count',
            <GameCard
                game="dice"
                thumbnail="/images/dice.jpg"
                isActive={false}
            />
        ));
    });

    describe('Header Component', () => {
        it('renders header without user', createVisualTest('header-no-user',
            <Header
                walletConnected={false}
                balance={[]}
            />
        ));

        it('renders header with connected wallet', createVisualTest('header-connected',
            <Header
                user={{ address: '0x123...abc' }}
                walletConnected={true}
                balance={[
                    { symbol: 'SOL', amount: 10.5 },
                    { symbol: 'USDC', amount: 1000 }
                ]}
            />
        ));

        it('renders mobile header', () => {
            // Mock mobile viewport
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: 375,
            });

            const { container } = render(
                <Header
                    walletConnected={false}
                    balance={[]}
                    onMenuToggle={() => { }}
                />
            );

            expect(container.firstChild).toMatchSnapshot('header-mobile-visual-snapshot');
        });
    });

    describe('Sidebar Component', () => {
        const mockCategories = [
            { id: 'dice', name: 'Dice Games', icon: '🎲', count: 3 },
            { id: 'cards', name: 'Card Games', icon: '🃏', count: 5 },
            { id: 'roulette', name: 'Roulette', icon: '🎰', count: 2 }
        ];

        it('renders expanded sidebar correctly', createVisualTest('sidebar-expanded',
            <Sidebar
                collapsed={false}
                activeSection="games"
                gameCategories={mockCategories}
            />
        ));

        it('renders collapsed sidebar correctly', createVisualTest('sidebar-collapsed',
            <Sidebar
                collapsed={true}
                activeSection="games"
                gameCategories={mockCategories}
            />
        ));

        it('renders sidebar with different active sections', () => {
            const { container } = render(
                <div className="space-x-4 flex">
                    <Sidebar
                        collapsed={false}
                        activeSection="games"
                        gameCategories={mockCategories}
                    />
                    <Sidebar
                        collapsed={false}
                        activeSection="pools"
                        gameCategories={mockCategories}
                    />
                </div>
            );

            expect(container.firstChild).toMatchSnapshot('sidebar-active-sections-visual-snapshot');
        });
    });

    describe('Input Component', () => {
        it('renders basic input correctly', createVisualTest('input-basic',
            <Input placeholder="Enter text..." />
        ));

        it('renders input with label correctly', createVisualTest('input-with-label',
            <Input label="Username" placeholder="Enter username..." />
        ));

        it('renders input with error correctly', createVisualTest('input-error',
            <Input
                label="Email"
                placeholder="Enter email..."
                error="Invalid email format"
            />
        ));

        it('renders disabled input correctly', createVisualTest('input-disabled',
            <Input
                label="Disabled Field"
                placeholder="Cannot edit..."
                disabled
            />
        ));

        it('renders input variants', () => {
            const { container } = render(
                <div className="space-y-4">
                    <Input type="text" placeholder="Text input" />
                    <Input type="email" placeholder="Email input" />
                    <Input type="password" placeholder="Password input" />
                    <Input type="number" placeholder="Number input" />
                </div>
            );

            expect(container.firstChild).toMatchSnapshot('input-variants-visual-snapshot');
        });
    });

    describe('Dark Theme Consistency', () => {
        it('renders all components with dark theme', () => {
            const { container } = render(
                <div className="bg-neutral-900 p-8 space-y-6">
                    <Header walletConnected={false} balance={[]} />

                    <div className="flex space-x-6">
                        <Sidebar
                            collapsed={false}
                            activeSection="games"
                            gameCategories={[
                                { id: 'dice', name: 'Dice Games', icon: '🎲', count: 3 }
                            ]}
                        />

                        <div className="space-y-4">
                            <Card>
                                <h3 className="text-white">Dark Theme Card</h3>
                                <p className="text-neutral-400">Content in dark theme</p>
                            </Card>

                            <div className="space-x-4">
                                <Button variant="primary">Primary</Button>
                                <Button variant="secondary">Secondary</Button>
                                <Button variant="ghost">Ghost</Button>
                            </div>

                            <GameCard
                                game="coinflip"
                                thumbnail="/images/coinflip.jpg"
                                isActive={false}
                                playerCount={1247}
                            />
                        </div>
                    </div>
                </div>
            );

            expect(container.firstChild).toMatchSnapshot('dark-theme-consistency-visual-snapshot');
        });
    });

    describe('Responsive Layout Tests', () => {
        const testViewports = [
            { name: 'mobile', width: 375 },
            { name: 'tablet', width: 768 },
            { name: 'desktop', width: 1024 },
            { name: 'wide', width: 1440 }
        ];

        testViewports.forEach(viewport => {
            it(`renders correctly on ${viewport.name} viewport`, () => {
                // Mock viewport width
                Object.defineProperty(window, 'innerWidth', {
                    writable: true,
                    configurable: true,
                    value: viewport.width,
                });

                const { container } = render(
                    <div className="min-h-screen">
                        <Header walletConnected={false} balance={[]} />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                            <GameCard game="coinflip" thumbnail="/test.jpg" isActive={false} />
                            <GameCard game="dice" thumbnail="/test.jpg" isActive={false} />
                            <GameCard game="roulette" thumbnail="/test.jpg" isActive={false} />
                        </div>
                    </div>
                );

                expect(container.firstChild).toMatchSnapshot(`responsive-${viewport.name}-visual-snapshot`);
            });
        });
    });

    describe('Color Palette Consistency', () => {
        it('renders DJI color palette correctly', () => {
            const { container } = render(
                <div className="p-8 space-y-4">
                    {/* Primary Colors */}
                    <div className="flex space-x-4">
                        <div className="w-16 h-16 bg-black rounded"></div>
                        <div className="w-16 h-16 bg-neutral-800 rounded"></div>
                        <div className="w-16 h-16 bg-white rounded border"></div>
                    </div>

                    {/* Accent Colors */}
                    <div className="flex space-x-4">
                        <div className="w-16 h-16 bg-blue-600 rounded"></div>
                        <div className="w-16 h-16 bg-blue-500 rounded"></div>
                        <div className="w-16 h-16 bg-orange-500 rounded"></div>
                    </div>

                    {/* Status Colors */}
                    <div className="flex space-x-4">
                        <div className="w-16 h-16 bg-green-500 rounded"></div>
                        <div className="w-16 h-16 bg-red-500 rounded"></div>
                        <div className="w-16 h-16 bg-yellow-500 rounded"></div>
                    </div>
                </div>
            );

            expect(container.firstChild).toMatchSnapshot('dji-color-palette-visual-snapshot');
        });
    });

    describe('Animation States', () => {
        it('renders loading states correctly', () => {
            const { container } = render(
                <div className="space-y-4">
                    <Button loading>Loading Button</Button>
                    <div className="animate-pulse bg-neutral-700 h-4 rounded"></div>
                    <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                </div>
            );

            expect(container.firstChild).toMatchSnapshot('animation-states-visual-snapshot');
        });

        it('renders hover states (simulated)', () => {
            const { container } = render(
                <div className="space-y-4">
                    <Button className="hover:bg-blue-600">Hover Button</Button>
                    <Card className="hover:shadow-lg">Hover Card</Card>
                    <GameCard
                        game="coinflip"
                        thumbnail="/test.jpg"
                        isActive={false}
                        className="hover:scale-105"
                    />
                </div>
            );

            expect(container.firstChild).toMatchSnapshot('hover-states-visual-snapshot');
        });
    });
});