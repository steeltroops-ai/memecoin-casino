'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';

// Import all redesigned UI components
import { Header } from '@/components/ui/Header';
import { Sidebar } from '@/components/ui/Sidebar';
import { GameCard } from '@/components/ui/GameCard';
import { GameGrid } from '@/components/ui/GameGrid';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';

// Import game components
import { CoinFlipGameEnhanced } from '@/components/games/CoinFlipGameEnhanced';
import { DiceGameEnhanced } from '@/components/games/DiceGameEnhanced';
import { RouletteGameEnhanced } from '@/components/games/RouletteGameEnhanced';

// Import pool components
import { PoolDashboard } from '@/components/pools/PoolDashboard';
import { PoolList } from '@/components/pools/PoolList';
import { CreatePool } from '@/components/pools/CreatePool';

// Import history components
import { BetHistoryRedesigned } from '@/components/history/BetHistoryRedesigned';
import { PerformanceMetrics } from '@/components/history/PerformanceMetrics';

// Import existing functionality
import { WalletProvider } from '@/components/WalletProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import { SecurityProvider } from '@/components/SecurityProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';

// Types for integrated state management
interface UIState {
    activeGame: 'coinflip' | 'dice' | 'roulette' | null;
    activeSection: 'games' | 'pools' | 'history' | 'dashboard';
    sidebarCollapsed: boolean;
    mobileMenuOpen: boolean;
    notifications: Notification[];
    loadingStates: Record<string, boolean>;
    theme: 'dark' | 'light';
}

interface UIAction {
    type: 'SET_ACTIVE_GAME' | 'SET_ACTIVE_SECTION' | 'TOGGLE_SIDEBAR' | 'TOGGLE_MOBILE_MENU' |
    'ADD_NOTIFICATION' | 'REMOVE_NOTIFICATION' | 'SET_LOADING' | 'SET_THEME';
    payload?: any;
}

interface Notification {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
}

// Initial state
const initialState: UIState = {
    activeGame: null,
    activeSection: 'games',
    sidebarCollapsed: false,
    mobileMenuOpen: false,
    notifications: [],
    loadingStates: {},
    theme: 'dark'
};

// Reducer for UI state management
function uiReducer(state: UIState, action: UIAction): UIState {
    switch (action.type) {
        case 'SET_ACTIVE_GAME':
            return { ...state, activeGame: action.payload };
        case 'SET_ACTIVE_SECTION':
            return { ...state, activeSection: action.payload };
        case 'TOGGLE_SIDEBAR':
            return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
        case 'TOGGLE_MOBILE_MENU':
            return { ...state, mobileMenuOpen: !state.mobileMenuOpen };
        case 'ADD_NOTIFICATION':
            return {
                ...state,
                notifications: [...state.notifications, action.payload]
            };
        case 'REMOVE_NOTIFICATION':
            return {
                ...state,
                notifications: state.notifications.filter(n => n.id !== action.payload)
            };
        case 'SET_LOADING':
            return {
                ...state,
                loadingStates: { ...state.loadingStates, [action.payload.key]: action.payload.loading }
            };
        case 'SET_THEME':
            return { ...state, theme: action.payload };
        default:
            return state;
    }
}

// Context for UI state
const UIContext = createContext<{
    state: UIState;
    dispatch: React.Dispatch<UIAction>;
} | null>(null);

// Hook to use UI context
export const useUI = () => {
    const context = useContext(UIContext);
    if (!context) {
        throw new Error('useUI must be used within UIProvider');
    }
    return context;
};

// UI Provider component
export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(uiReducer, initialState);

    // Auto-remove notifications after duration
    useEffect(() => {
        state.notifications.forEach(notification => {
            if (notification.duration) {
                const timer = setTimeout(() => {
                    dispatch({ type: 'REMOVE_NOTIFICATION', payload: notification.id });
                }, notification.duration);
                return () => clearTimeout(timer);
            }
        });
    }, [state.notifications]);

    return (
        <UIContext.Provider value={{ state, dispatch }}>
            {children}
        </UIContext.Provider>
    );
};

// Main integrated layout component
export const IntegratedCasinoLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { state, dispatch } = useUI();
    const { connected } = useWallet();

    // Handle responsive behavior
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                dispatch({ type: 'TOGGLE_SIDEBAR' });
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [dispatch]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900">
            {/* Integrated Header */}
            <Header
                user={connected ? { address: 'connected' } : undefined}
                walletConnected={connected}
                balance={[]}
                onMenuToggle={() => dispatch({ type: 'TOGGLE_MOBILE_MENU' })}
            />

            <div className="flex">
                {/* Integrated Sidebar */}
                <Sidebar
                    collapsed={state.sidebarCollapsed}
                    activeSection={state.activeSection}
                    gameCategories={[
                        { id: 'dice', name: 'Dice Games', icon: '🎲', count: 3 },
                        { id: 'cards', name: 'Card Games', icon: '🃏', count: 5 },
                        { id: 'roulette', name: 'Roulette', icon: '🎰', count: 2 },
                        { id: 'slots', name: 'Slots', icon: '🎰', count: 10 }
                    ]}
                    onSectionChange={(section) => dispatch({ type: 'SET_ACTIVE_SECTION', payload: section })}
                    onToggle={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
                />

                {/* Main Content Area */}
                <main className={`flex-1 transition-all duration-300 ${state.sidebarCollapsed ? 'ml-16' : 'ml-80'
                    } lg:ml-0`}>
                    <Container className="p-6">
                        {children}
                    </Container>
                </main>
            </div>

            {/* Notification System */}
            <div className="fixed top-20 right-4 z-50 space-y-2">
                {state.notifications.map(notification => (
                    <div
                        key={notification.id}
                        className={`p-4 rounded-lg shadow-lg transform transition-all duration-300 ${notification.type === 'success' ? 'bg-green-600' :
                                notification.type === 'error' ? 'bg-red-600' :
                                    notification.type === 'warning' ? 'bg-orange-600' :
                                        'bg-blue-600'
                            } text-white`}
                    >
                        <div className="flex items-center justify-between">
                            <span>{notification.message}</span>
                            <button
                                onClick={() => dispatch({ type: 'REMOVE_NOTIFICATION', payload: notification.id })}
                                className="ml-4 text-white hover:text-gray-200"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Game section component with integrated UI
export const IntegratedGameSection: React.FC = () => {
    const { state, dispatch } = useUI();

    const games = [
        {
            id: 'coinflip',
            name: 'Coin Flip',
            thumbnail: '/images/coinflip.jpg',
            playerCount: 1247,
            isActive: state.activeGame === 'coinflip'
        },
        {
            id: 'dice',
            name: 'Dice Roll',
            thumbnail: '/images/dice.jpg',
            playerCount: 892,
            isActive: state.activeGame === 'dice'
        },
        {
            id: 'roulette',
            name: 'Roulette',
            thumbnail: '/images/roulette.jpg',
            playerCount: 2156,
            isActive: state.activeGame === 'roulette'
        }
    ];

    const renderActiveGame = () => {
        switch (state.activeGame) {
            case 'coinflip':
                return <CoinFlipGameEnhanced />;
            case 'dice':
                return <DiceGameEnhanced />;
            case 'roulette':
                return <RouletteGameEnhanced />;
            default:
                return (
                    <Card className="p-8 text-center">
                        <h3 className="text-2xl font-bold text-white mb-4">Select a Game</h3>
                        <p className="text-neutral-400">Choose from our collection of provably fair games</p>
                    </Card>
                );
        }
    };

    return (
        <div className="space-y-6">
            {!state.activeGame ? (
                <>
                    <div className="text-center mb-8">
                        <h2 className="text-4xl font-bold text-white mb-4">Casino Games</h2>
                        <p className="text-neutral-400 text-lg">
                            Provably fair games powered by Solana blockchain
                        </p>
                    </div>

                    <GameGrid>
                        {games.map(game => (
                            <GameCard
                                key={game.id}
                                game={game.id as any}
                                thumbnail={game.thumbnail}
                                isActive={game.isActive}
                                playerCount={game.playerCount}
                                onClick={() => dispatch({ type: 'SET_ACTIVE_GAME', payload: game.id })}
                            />
                        ))}
                    </GameGrid>
                </>
            ) : (
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-bold text-white">
                            {games.find(g => g.id === state.activeGame)?.name}
                        </h2>
                        <Button
                            variant="ghost"
                            onClick={() => dispatch({ type: 'SET_ACTIVE_GAME', payload: null })}
                        >
                            ← Back to Games
                        </Button>
                    </div>

                    {renderActiveGame()}
                </div>
            )}
        </div>
    );
};

// Pool section component with integrated UI
export const IntegratedPoolSection: React.FC = () => {
    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-4xl font-bold text-white mb-4">Liquidity Pools</h2>
                <p className="text-neutral-400 text-lg">
                    Manage and create liquidity pools for the casino
                </p>
            </div>

            <PoolDashboard
                pools={[]}
                userPools={[]}
                totalStats={{
                    totalLiquidity: 0,
                    totalVolume: 0,
                    totalPools: 0,
                    averageAPY: 0
                }}
            />
        </div>
    );
};

// History section component with integrated UI
export const IntegratedHistorySection: React.FC = () => {
    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-4xl font-bold text-white mb-4">Betting History</h2>
                <p className="text-neutral-400 text-lg">
                    Track your performance and transaction history
                </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <BetHistoryRedesigned />
                <PerformanceMetrics />
            </div>
        </div>
    );
};

// Main integrated app component
export const IntegratedCasinoApp: React.FC = () => {
    const { state } = useUI();

    const renderActiveSection = () => {
        switch (state.activeSection) {
            case 'games':
                return <IntegratedGameSection />;
            case 'pools':
                return <IntegratedPoolSection />;
            case 'history':
                return <IntegratedHistorySection />;
            default:
                return <IntegratedGameSection />;
        }
    };

    return (
        <ErrorBoundary>
            <WalletProvider>
                <ThemeProvider>
                    <SecurityProvider>
                        <UIProvider>
                            <IntegratedCasinoLayout>
                                {renderActiveSection()}
                            </IntegratedCasinoLayout>
                        </UIProvider>
                    </SecurityProvider>
                </ThemeProvider>
            </WalletProvider>
        </ErrorBoundary>
    );
};