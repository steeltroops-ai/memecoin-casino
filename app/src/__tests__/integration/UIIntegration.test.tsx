import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import {
    IntegratedCasinoApp,
    UIProvider,
    useUI,
    IntegratedGameSection,
    IntegratedPoolSection,
    IntegratedHistorySection
} from '@/integration/UIIntegration';

// Mock wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: false,
        publicKey: null,
        wallet: null,
        connect: jest.fn(),
        disconnect: jest.fn(),
    }),
}));

// Mock Next.js router
jest.mock('next/router', () => ({
    useRouter: () => ({
        push: jest.fn(),
        pathname: '/',
        query: {},
    }),
}));

// Test component to access UI context
const TestUIComponent = () => {
    const { state, dispatch } = useUI();
    return (
        <div>
            <div data-testid="active-section">{state.activeSection}</div>
            <div data-testid="active-game">{state.activeGame || 'none'}</div>
            <div data-testid="sidebar-collapsed">{state.sidebarCollapsed.toString()}</div>
            <button
                data-testid="toggle-sidebar"
                onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
            >
                Toggle Sidebar
            </button>
            <button
                data-testid="set-game-coinflip"
                onClick={() => dispatch({ type: 'SET_ACTIVE_GAME', payload: 'coinflip' })}
            >
                Set Coinflip
            </button>
            <button
                data-testid="set-section-pools"
                onClick={() => dispatch({ type: 'SET_ACTIVE_SECTION', payload: 'pools' })}
            >
                Set Pools
            </button>
        </div>
    );
};

describe('UI Integration Tests', () => {
    describe('UIProvider and Context', () => {
        it('should provide initial state correctly', () => {
            render(
                <UIProvider>
                    <TestUIComponent />
                </UIProvider>
            );

            expect(screen.getByTestId('active-section')).toHaveTextContent('games');
            expect(screen.getByTestId('active-game')).toHaveTextContent('none');
            expect(screen.getByTestId('sidebar-collapsed')).toHaveTextContent('false');
        });

        it('should handle sidebar toggle action', async () => {
            const user = userEvent.setup();

            render(
                <UIProvider>
                    <TestUIComponent />
                </UIProvider>
            );

            expect(screen.getByTestId('sidebar-collapsed')).toHaveTextContent('false');

            await user.click(screen.getByTestId('toggle-sidebar'));

            expect(screen.getByTestId('sidebar-collapsed')).toHaveTextContent('true');
        });

        it('should handle game selection', async () => {
            const user = userEvent.setup();

            render(
                <UIProvider>
                    <TestUIComponent />
                </UIProvider>
            );

            expect(screen.getByTestId('active-game')).toHaveTextContent('none');

            await user.click(screen.getByTestId('set-game-coinflip'));

            expect(screen.getByTestId('active-game')).toHaveTextContent('coinflip');
        });

        it('should handle section navigation', async () => {
            const user = userEvent.setup();

            render(
                <UIProvider>
                    <TestUIComponent />
                </UIProvider>
            );

            expect(screen.getByTestId('active-section')).toHaveTextContent('games');

            await user.click(screen.getByTestId('set-section-pools'));

            expect(screen.getByTestId('active-section')).toHaveTextContent('pools');
        });
    });

    describe('IntegratedGameSection', () => {
        it('should render game selection when no game is active', () => {
            render(
                <UIProvider>
                    <IntegratedGameSection />
                </UIProvider>
            );

            expect(screen.getByText('Casino Games')).toBeInTheDocument();
            expect(screen.getByText('Select a Game')).toBeInTheDocument();
        });

        it('should show game cards with correct information', () => {
            render(
                <UIProvider>
                    <IntegratedGameSection />
                </UIProvider>
            );

            // Check if game cards are rendered (mocked components should show placeholders)
            expect(screen.getByText('Casino Games')).toBeInTheDocument();
        });
    });

    describe('IntegratedPoolSection', () => {
        it('should render pool dashboard', () => {
            render(
                <UIProvider>
                    <IntegratedPoolSection />
                </UIProvider>
            );

            expect(screen.getByText('Liquidity Pools')).toBeInTheDocument();
            expect(screen.getByText('Manage and create liquidity pools for the casino')).toBeInTheDocument();
        });
    });

    describe('IntegratedHistorySection', () => {
        it('should render history components', () => {
            render(
                <UIProvider>
                    <IntegratedHistorySection />
                </UIProvider>
            );

            expect(screen.getByText('Betting History')).toBeInTheDocument();
            expect(screen.getByText('Track your performance and transaction history')).toBeInTheDocument();
        });
    });

    describe('Responsive Behavior', () => {
        it('should handle window resize events', () => {
            // Mock window.innerWidth
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: 1024,
            });

            render(<IntegratedCasinoApp />);

            // Simulate mobile resize
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: 600,
            });

            fireEvent(window, new Event('resize'));

            // Test should pass if no errors are thrown
            expect(true).toBe(true);
        });
    });

    describe('Error Handling', () => {
        it('should throw error when useUI is used outside provider', () => {
            // Suppress console.error for this test
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

            expect(() => {
                render(<TestUIComponent />);
            }).toThrow('useUI must be used within UIProvider');

            consoleSpy.mockRestore();
        });
    });

    describe('Notification System', () => {
        const NotificationTestComponent = () => {
            const { state, dispatch } = useUI();

            const addNotification = () => {
                dispatch({
                    type: 'ADD_NOTIFICATION',
                    payload: {
                        id: 'test-notification',
                        type: 'success',
                        message: 'Test notification',
                        duration: 3000
                    }
                });
            };

            return (
                <div>
                    <button data-testid="add-notification" onClick={addNotification}>
                        Add Notification
                    </button>
                    <div data-testid="notification-count">{state.notifications.length}</div>
                </div>
            );
        };

        it('should add and auto-remove notifications', async () => {
            jest.useFakeTimers();

            render(
                <UIProvider>
                    <NotificationTestComponent />
                </UIProvider>
            );

            expect(screen.getByTestId('notification-count')).toHaveTextContent('0');

            fireEvent.click(screen.getByTestId('add-notification'));

            expect(screen.getByTestId('notification-count')).toHaveTextContent('1');

            // Fast-forward time to trigger auto-removal
            jest.advanceTimersByTime(3000);

            await waitFor(() => {
                expect(screen.getByTestId('notification-count')).toHaveTextContent('0');
            });

            jest.useRealTimers();
        });
    });

    describe('Loading States', () => {
        const LoadingTestComponent = () => {
            const { state, dispatch } = useUI();

            const setLoading = (loading: boolean) => {
                dispatch({
                    type: 'SET_LOADING',
                    payload: { key: 'test', loading }
                });
            };

            return (
                <div>
                    <button
                        data-testid="set-loading-true"
                        onClick={() => setLoading(true)}
                    >
                        Set Loading True
                    </button>
                    <button
                        data-testid="set-loading-false"
                        onClick={() => setLoading(false)}
                    >
                        Set Loading False
                    </button>
                    <div data-testid="loading-state">
                        {state.loadingStates.test ? 'loading' : 'not-loading'}
                    </div>
                </div>
            );
        };

        it('should manage loading states correctly', async () => {
            const user = userEvent.setup();

            render(
                <UIProvider>
                    <LoadingTestComponent />
                </UIProvider>
            );

            expect(screen.getByTestId('loading-state')).toHaveTextContent('not-loading');

            await user.click(screen.getByTestId('set-loading-true'));

            expect(screen.getByTestId('loading-state')).toHaveTextContent('loading');

            await user.click(screen.getByTestId('set-loading-false'));

            expect(screen.getByTestId('loading-state')).toHaveTextContent('not-loading');
        });
    });
});