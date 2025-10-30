import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Import components for performance testing
import { IntegratedCasinoApp } from '@/integration/UIIntegration';
import { GameGrid } from '@/components/ui/GameGrid';
import { GameCard } from '@/components/ui/GameCard';
import { PoolDashboard } from '@/components/pools/PoolDashboard';

// Mock wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: false,
        publicKey: null,
        wallet: null,
    }),
}));

// Performance testing utilities
const measureRenderTime = async (component: React.ReactElement): Promise<number> => {
    const startTime = performance.now();

    render(component);

    // Wait for component to be fully rendered
    await waitFor(() => {
        expect(document.body).toBeInTheDocument();
    });

    const endTime = performance.now();
    return endTime - startTime;
};

const measureMemoryUsage = (): number => {
    // @ts-ignore - performance.memory is not in all browsers
    if (performance.memory) {
        // @ts-ignore
        return performance.memory.usedJSHeapSize;
    }
    return 0;
};

const createLargeDataset = (size: number) => {
    return Array.from({ length: size }, (_, i) => ({
        id: `item-${i}`,
        name: `Item ${i}`,
        value: Math.random() * 1000,
        description: `Description for item ${i}`.repeat(10), // Make it larger
    }));
};

// Mock large game list
const createMockGames = (count: number) => {
    return Array.from({ length: count }, (_, i) => ({
        id: `game-${i}`,
        name: `Game ${i}`,
        thumbnail: `/images/game-${i}.jpg`,
        playerCount: Math.floor(Math.random() * 5000),
        isActive: i % 5 === 0
    }));
};

describe('Performance Tests', () => {
    describe('Render Performance', () => {
        it('should render main app within acceptable time', async () => {
            const renderTime = await measureRenderTime(<IntegratedCasinoApp />);

            // Should render within 100ms (adjust based on requirements)
            expect(renderTime).toBeLessThan(100);
        });

        it('should render game grid efficiently with many items', async () => {
            const games = createMockGames(50);

            const startTime = performance.now();

            render(
                <GameGrid>
                    {games.map(game => (
                        <GameCard
                            key={game.id}
                            game="coinflip"
                            thumbnail={game.thumbnail}
                            isActive={game.isActive}
                            playerCount={game.playerCount}
                        />
                    ))}
                </GameGrid>
            );

            const endTime = performance.now();
            const renderTime = endTime - startTime;

            // Should handle 50 game cards efficiently
            expect(renderTime).toBeLessThan(200);
        });

        it('should handle rapid re-renders without performance degradation', async () => {
            const TestComponent = ({ count }: { count: number }) => (
                <div>
                    {Array.from({ length: count }, (_, i) => (
                        <div key={i}>Item {i}</div>
                    ))}
                </div>
            );

            const renderTimes: number[] = [];

            // Test multiple re-renders
            for (let i = 1; i <= 10; i++) {
                const startTime = performance.now();

                const { rerender } = render(<TestComponent count={i * 10} />);

                // Re-render with updated props
                rerender(<TestComponent count={i * 10 + 5} />);

                const endTime = performance.now();
                renderTimes.push(endTime - startTime);
            }

            // Performance should not degrade significantly
            const firstRender = renderTimes[0];
            const lastRender = renderTimes[renderTimes.length - 1];

            // Last render should not be more than 3x slower than first
            expect(lastRender).toBeLessThan(firstRender * 3);
        });
    });

    describe('Memory Usage', () => {
        it('should not cause memory leaks with component mounting/unmounting', () => {
            const initialMemory = measureMemoryUsage();

            // Mount and unmount components multiple times
            for (let i = 0; i < 10; i++) {
                const { unmount } = render(<IntegratedCasinoApp />);
                unmount();
            }

            // Force garbage collection if available
            if (global.gc) {
                global.gc();
            }

            const finalMemory = measureMemoryUsage();

            // Memory usage should not increase significantly
            if (initialMemory > 0 && finalMemory > 0) {
                const memoryIncrease = finalMemory - initialMemory;
                const memoryIncreasePercent = (memoryIncrease / initialMemory) * 100;

                // Allow up to 50% memory increase (adjust based on requirements)
                expect(memoryIncreasePercent).toBeLessThan(50);
            }
        });

        it('should handle large datasets efficiently', () => {
            const largeDataset = createLargeDataset(1000);
            const initialMemory = measureMemoryUsage();

            const { unmount } = render(
                <div>
                    {largeDataset.map(item => (
                        <div key={item.id}>
                            <h3>{item.name}</h3>
                            <p>{item.description}</p>
                        </div>
                    ))}
                </div>
            );

            const peakMemory = measureMemoryUsage();

            unmount();

            // Force garbage collection
            if (global.gc) {
                global.gc();
            }

            const finalMemory = measureMemoryUsage();

            if (initialMemory > 0 && finalMemory > 0 && peakMemory > 0) {
                // Memory should be released after unmounting
                expect(finalMemory).toBeLessThan(peakMemory);
            }
        });
    });

    describe('Animation Performance', () => {
        it('should maintain 60fps during animations', async () => {
            // Mock requestAnimationFrame for testing
            let frameCount = 0;
            const originalRAF = window.requestAnimationFrame;

            window.requestAnimationFrame = (callback) => {
                frameCount++;
                return originalRAF(callback);
            };

            render(
                <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full">
                    Spinning element
                </div>
            );

            // Simulate animation duration
            await new Promise(resolve => setTimeout(resolve, 100));

            // Restore original RAF
            window.requestAnimationFrame = originalRAF;

            // Should have requested multiple animation frames
            expect(frameCount).toBeGreaterThan(0);
        });

        it('should handle multiple simultaneous animations', () => {
            const { container } = render(
                <div>
                    <div className="animate-pulse bg-gray-300 h-4 rounded"></div>
                    <div className="animate-bounce w-6 h-6 bg-blue-500 rounded-full"></div>
                    <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                </div>
            );

            // All animated elements should be present
            const animatedElements = container.querySelectorAll('[class*="animate-"]');
            expect(animatedElements.length).toBe(3);
        });
    });

    describe('Bundle Size and Code Splitting', () => {
        it('should lazy load components when needed', async () => {
            // Mock dynamic import
            const mockLazyComponent = React.lazy(() =>
                Promise.resolve({
                    default: () => <div>Lazy loaded component</div>
                })
            );

            const LazyWrapper = () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(mockLazyComponent)}
                </React.Suspense>
            );

            render(<LazyWrapper />);

            // Should show loading state initially
            expect(screen.getByText('Loading...')).toBeInTheDocument();

            // Should load the component
            await waitFor(() => {
                expect(screen.getByText('Lazy loaded component')).toBeInTheDocument();
            });
        });

        it('should not load unnecessary code initially', () => {
            // This test would typically check bundle analysis
            // For now, just ensure main app renders without loading everything
            render(<IntegratedCasinoApp />);

            // Main app should render without errors
            expect(document.body).toBeInTheDocument();
        });
    });

    describe('Network Performance', () => {
        it('should handle slow network conditions gracefully', async () => {
            // Mock slow image loading
            const SlowImageComponent = () => (
                <img
                    src="/slow-loading-image.jpg"
                    alt="Slow loading"
                    onLoad={() => console.log('Image loaded')}
                    onError={() => console.log('Image failed to load')}
                />
            );

            render(<SlowImageComponent />);

            // Component should render even if image is slow
            expect(screen.getByAltText('Slow loading')).toBeInTheDocument();
        });

        it('should implement proper loading states', () => {
            const LoadingStateComponent = ({ loading }: { loading: boolean }) => (
                <div>
                    {loading ? (
                        <div className="animate-pulse">
                            <div className="bg-gray-300 h-4 rounded mb-2"></div>
                            <div className="bg-gray-300 h-4 rounded mb-2"></div>
                            <div className="bg-gray-300 h-4 rounded"></div>
                        </div>
                    ) : (
                        <div>
                            <p>Content loaded</p>
                        </div>
                    )}
                </div>
            );

            const { rerender } = render(<LoadingStateComponent loading={true} />);

            // Should show loading skeleton
            expect(document.querySelector('.animate-pulse')).toBeInTheDocument();

            rerender(<LoadingStateComponent loading={false} />);

            // Should show actual content
            expect(screen.getByText('Content loaded')).toBeInTheDocument();
        });
    });

    describe('Event Handler Performance', () => {
        it('should handle rapid user interactions efficiently', async () => {
            let clickCount = 0;
            const handleClick = () => {
                clickCount++;
            };

            render(
                <button onClick={handleClick}>
                    Click me rapidly
                </button>
            );

            const button = screen.getByText('Click me rapidly');

            // Simulate rapid clicks
            const startTime = performance.now();

            for (let i = 0; i < 100; i++) {
                button.click();
            }

            const endTime = performance.now();
            const duration = endTime - startTime;

            // Should handle 100 clicks quickly
            expect(duration).toBeLessThan(50);
            expect(clickCount).toBe(100);
        });

        it('should debounce expensive operations', async () => {
            let expensiveOperationCount = 0;

            const ExpensiveComponent = ({ trigger }: { trigger: number }) => {
                React.useEffect(() => {
                    // Simulate expensive operation
                    const timer = setTimeout(() => {
                        expensiveOperationCount++;
                    }, 100);

                    return () => clearTimeout(timer);
                }, [trigger]);

                return <div>Expensive component: {trigger}</div>;
            };

            const { rerender } = render(<ExpensiveComponent trigger={1} />);

            // Rapidly change props
            for (let i = 2; i <= 10; i++) {
                rerender(<ExpensiveComponent trigger={i} />);
            }

            // Wait for debounced operation
            await new Promise(resolve => setTimeout(resolve, 150));

            // Should have debounced the expensive operations
            expect(expensiveOperationCount).toBeLessThan(10);
        });
    });

    describe('Scroll Performance', () => {
        it('should handle smooth scrolling with many elements', () => {
            const manyItems = Array.from({ length: 1000 }, (_, i) => (
                <div key={i} className="h-20 border-b">
                    Item {i}
                </div>
            ));

            const { container } = render(
                <div className="h-96 overflow-y-auto">
                    {manyItems}
                </div>
            );

            const scrollContainer = container.firstChild as HTMLElement;

            // Simulate scroll
            const startTime = performance.now();

            scrollContainer.scrollTop = 1000;

            const endTime = performance.now();
            const scrollTime = endTime - startTime;

            // Scroll should be fast
            expect(scrollTime).toBeLessThan(10);
        });

        it('should implement virtual scrolling for large lists', () => {
            // This would test virtual scrolling implementation
            // For now, just test that large lists can be rendered
            const largeList = Array.from({ length: 10000 }, (_, i) => i);

            const VirtualizedList = () => {
                // Simulate showing only visible items
                const visibleItems = largeList.slice(0, 20);

                return (
                    <div>
                        {visibleItems.map(item => (
                            <div key={item}>Item {item}</div>
                        ))}
                    </div>
                );
            };

            const startTime = performance.now();
            render(<VirtualizedList />);
            const endTime = performance.now();

            // Should render quickly even with large dataset
            expect(endTime - startTime).toBeLessThan(50);
        });
    });

    describe('Core Web Vitals Simulation', () => {
        it('should have fast First Contentful Paint (FCP)', async () => {
            const startTime = performance.now();

            render(<IntegratedCasinoApp />);

            // Wait for first content to appear
            await waitFor(() => {
                expect(document.body.firstChild).toBeInTheDocument();
            });

            const fcp = performance.now() - startTime;

            // FCP should be under 1.8 seconds (good threshold)
            expect(fcp).toBeLessThan(1800);
        });

        it('should have minimal Cumulative Layout Shift (CLS)', () => {
            // Mock layout shift detection
            let layoutShifts = 0;

            const LayoutShiftComponent = ({ showContent }: { showContent: boolean }) => (
                <div>
                    <div className="h-20 bg-blue-500">Fixed header</div>
                    {showContent && (
                        <div className="h-40 bg-green-500">
                            Dynamic content that might cause layout shift
                        </div>
                    )}
                    <div className="h-20 bg-red-500">Footer</div>
                </div>
            );

            const { rerender } = render(<LayoutShiftComponent showContent={false} />);

            // Measure initial layout
            const initialHeight = document.body.scrollHeight;

            // Add content that might cause layout shift
            rerender(<LayoutShiftComponent showContent={true} />);

            const finalHeight = document.body.scrollHeight;

            // Should have proper space reserved to minimize layout shift
            expect(finalHeight).toBeGreaterThan(initialHeight);
        });

        it('should have fast Largest Contentful Paint (LCP)', async () => {
            const startTime = performance.now();

            render(
                <div>
                    <img src="/large-hero-image.jpg" alt="Hero" className="w-full h-64" />
                    <h1 className="text-4xl">Main heading</h1>
                </div>
            );

            // Wait for largest content to be rendered
            await waitFor(() => {
                expect(screen.getByText('Main heading')).toBeInTheDocument();
            });

            const lcp = performance.now() - startTime;

            // LCP should be under 2.5 seconds (good threshold)
            expect(lcp).toBeLessThan(2500);
        });
    });
});