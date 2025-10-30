'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Game Icons
const CoinFlipIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" />
    </svg>
);

const DiceIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="8" cy="8" r="1" />
        <circle cx="16" cy="8" r="1" />
        <circle cx="8" cy="16" r="1" />
        <circle cx="16" cy="16" r="1" />
        <circle cx="12" cy="12" r="1" />
    </svg>
);

const RouletteIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1" fill="none" />
        <circle cx="12" cy="12" r="2" />
    </svg>
);

const SlotsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
        <line x1="8" y1="6" x2="8" y2="18" stroke="currentColor" strokeWidth="2" />
        <line x1="16" y1="6" x2="16" y2="18" stroke="currentColor" strokeWidth="2" />
        <circle cx="6" cy="10" r="1" />
        <circle cx="12" cy="10" r="1" />
        <circle cx="18" cy="10" r="1" />
    </svg>
);

const BlackjackIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="4" width="7" height="10" rx="1" ry="1" stroke="currentColor" strokeWidth="2" fill="none" />
        <rect x="14" y="4" width="7" height="10" rx="1" ry="1" stroke="currentColor" strokeWidth="2" fill="none" />
        <text x="6.5" y="11" fontSize="8" textAnchor="middle" fill="currentColor">A</text>
        <text x="17.5" y="11" fontSize="8" textAnchor="middle" fill="currentColor">K</text>
    </svg>
);

const PokerIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="2" y="6" width="6" height="9" rx="1" ry="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <rect x="6" y="4" width="6" height="9" rx="1" ry="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <rect x="10" y="6" width="6" height="9" rx="1" ry="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <rect x="14" y="8" width="6" height="9" rx="1" ry="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
);

const BaccaratIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="4" y="6" width="16" height="12" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="9" cy="12" r="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <circle cx="15" cy="12" r="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
);

const CrashIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 17l6-6 4 4 8-8" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M17 7h4v4" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="21" cy="3" r="2" fill="red" />
    </svg>
);

const MinesIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="3" width="18" height="18" rx="1" ry="1" stroke="currentColor" strokeWidth="2" fill="none" />
        <rect x="6" y="6" width="3" height="3" rx="0.5" ry="0.5" fill="currentColor" />
        <rect x="12" y="6" width="3" height="3" rx="0.5" ry="0.5" fill="currentColor" />
        <rect x="9" y="12" width="3" height="3" rx="0.5" ry="0.5" fill="currentColor" />
        <rect x="15" y="15" width="3" height="3" rx="0.5" ry="0.5" fill="currentColor" />
    </svg>
);

const PlinkoIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L2 22h20L12 2z" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="12" cy="8" r="1" />
        <circle cx="9" cy="12" r="1" />
        <circle cx="15" cy="12" r="1" />
        <circle cx="6" cy="16" r="1" />
        <circle cx="12" cy="16" r="1" />
        <circle cx="18" cy="16" r="1" />
    </svg>
);

const KenoIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="2" y="2" width="20" height="20" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="7" cy="7" r="1.5" />
        <circle cx="12" cy="7" r="1.5" />
        <circle cx="17" cy="7" r="1.5" />
        <circle cx="7" cy="12" r="1.5" />
        <circle cx="17" cy="12" r="1.5" />
        <circle cx="7" cy="17" r="1.5" />
        <circle cx="12" cy="17" r="1.5" />
        <circle cx="17" cy="17" r="1.5" />
    </svg>
);

const WheelIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
        <line x1="12" y1="2" x2="12" y2="22" stroke="currentColor" strokeWidth="1" />
        <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1" />
        <line x1="5.64" y1="5.64" x2="18.36" y2="18.36" stroke="currentColor" strokeWidth="1" />
        <line x1="5.64" y1="18.36" x2="18.36" y2="5.64" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="12" r="2" />
    </svg>
);

const LimboIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M2 20h20" stroke="currentColor" strokeWidth="2" />
        <path d="M5 20v-8a3 3 0 0 1 6 0v8" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M13 20v-12a3 3 0 0 1 6 0v12" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="8" cy="8" r="1" />
        <circle cx="16" cy="4" r="1" />
    </svg>
);

const HiLoIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <rect x="6" y="4" width="12" height="16" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M10 8l2-2 2 2" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M10 16l2 2 2-2" stroke="currentColor" strokeWidth="2" fill="none" />
        <line x1="12" y1="10" x2="12" y2="14" stroke="currentColor" strokeWidth="2" />
    </svg>
);

const MenuIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
    </svg>
);

const ChevronLeftIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
    </svg>
);

const HomeIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
    </svg>
);

const StatsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" />
    </svg>
);

const HistoryIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z" />
    </svg>
);

const PoolsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
);

interface SidebarProps {
    collapsed?: boolean;
    onToggle?: () => void;
}

interface GameItem {
    name: string;
    icon: React.ReactNode;
    href: string;
    isNew?: boolean;
    isHot?: boolean;
    multiplier?: string;
}

interface GameCategory {
    title: string;
    games: GameItem[];
}

const ProfessionalSidebar: React.FC<SidebarProps> = ({ collapsed = false, onToggle }) => {
    const pathname = usePathname();
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const mainNavItems = [
        { name: 'Home', icon: <HomeIcon />, href: '/' },
        { name: 'Statistics', icon: <StatsIcon />, href: '/stats' },
        { name: 'History', icon: <HistoryIcon />, href: '/history' },
        { name: 'Pools', icon: <PoolsIcon />, href: '/pools' },
    ];

    const gameCategories: GameCategory[] = [
        {
            title: 'Popular Games',
            games: [
                { name: 'Crash', icon: <CrashIcon />, href: '/games/crash', isHot: true, multiplier: '∞x' },
                { name: 'Mines', icon: <MinesIcon />, href: '/games/mines', isHot: true, multiplier: '24.75x' },
                { name: 'Plinko', icon: <PlinkoIcon />, href: '/games/plinko', multiplier: '1000x' },
                { name: 'Limbo', icon: <LimboIcon />, href: '/games/limbo', multiplier: '1,000,000x' },
            ]
        },
        {
            title: 'Classic Casino',
            games: [
                { name: 'Coin Flip', icon: <CoinFlipIcon />, href: '/games/coinflip', multiplier: '1.96x' },
                { name: 'Dice', icon: <DiceIcon />, href: '/games/dice', multiplier: '99x' },
                { name: 'Roulette', icon: <RouletteIcon />, href: '/games/roulette', multiplier: '36x' },
                { name: 'Wheel', icon: <WheelIcon />, href: '/games/wheel', multiplier: '50x' },
            ]
        },
        {
            title: 'Card Games',
            games: [
                { name: 'Blackjack', icon: <BlackjackIcon />, href: '/games/blackjack', multiplier: '3:2' },
                { name: 'Poker', icon: <PokerIcon />, href: '/games/poker', isNew: true },
                { name: 'Baccarat', icon: <BaccaratIcon />, href: '/games/baccarat', multiplier: '8:1' },
                { name: 'Hi-Lo', icon: <HiLoIcon />, href: '/games/hilo', multiplier: '12x' },
            ]
        },
        {
            title: 'Specialty Games',
            games: [
                { name: 'Slots', icon: <SlotsIcon />, href: '/games/slots', isNew: true, multiplier: '5000x' },
                { name: 'Keno', icon: <KenoIcon />, href: '/games/keno', multiplier: '10,000x' },
            ]
        }
    ];

    const NavItem: React.FC<{ item: any; isActive: boolean }> = ({ item, isActive }) => (
        <Link
            href={item.href}
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${isActive
                    ? 'bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                } ${collapsed ? 'justify-center px-2' : ''}`}
        >
            <div className={`flex-shrink-0 ${isActive ? 'text-blue-400' : 'group-hover:text-blue-400'} transition-colors duration-300`}>
                {item.icon}
            </div>
            {!collapsed && (
                <span className="font-medium truncate">{item.name}</span>
            )}
            {isActive && !collapsed && (
                <div className="absolute right-2 w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            )}
        </Link>
    );

    const GameItem: React.FC<{ game: GameItem; isActive: boolean }> = ({ game, isActive }) => (
        <Link
            href={game.href}
            className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all duration-300 group relative overflow-hidden ${isActive
                    ? 'bg-gradient-to-r from-blue-500/15 to-blue-600/15 text-blue-400 border-l-2 border-blue-500'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800/30'
                } ${collapsed ? 'justify-center px-2' : ''}`}
        >
            <div className={`flex-shrink-0 ${isActive ? 'text-blue-400' : 'group-hover:text-blue-400'} transition-colors duration-300`}>
                {game.icon}
            </div>
            {!collapsed && (
                <>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                            <span className="font-medium truncate text-sm">{game.name}</span>
                            {game.isNew && (
                                <span className="px-1.5 py-0.5 text-xs font-bold bg-green-500 text-white rounded-full">NEW</span>
                            )}
                            {game.isHot && (
                                <span className="px-1.5 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">HOT</span>
                            )}
                        </div>
                        {game.multiplier && (
                            <div className="text-xs text-neutral-500 mt-0.5">{game.multiplier}</div>
                        )}
                    </div>
                </>
            )}
        </Link>
    );

    return (
        <>
            {/* Mobile Overlay */}
            {isMobile && !collapsed && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={onToggle}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed left-0 top-0 h-full bg-gradient-to-b from-neutral-900/95 to-neutral-800/95 backdrop-blur-xl border-r border-neutral-700/50 z-50 transition-all duration-300 ${collapsed ? 'w-16' : 'w-72'
                } ${isMobile && collapsed ? '-translate-x-full' : 'translate-x-0'}`}>

                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-neutral-700/50">
                    {!collapsed && (
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-sm">🎰</span>
                            </div>
                            <h1 className="text-lg font-bold text-gradient-primary">Memecoin Casino</h1>
                        </div>
                    )}
                    <button
                        onClick={onToggle}
                        className="p-2 rounded-lg bg-neutral-800/50 hover:bg-neutral-700/50 text-neutral-400 hover:text-white transition-all duration-300"
                    >
                        {collapsed ? <MenuIcon /> : <ChevronLeftIcon />}
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6">

                    {/* Main Navigation */}
                    <div>
                        {!collapsed && (
                            <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3 px-2">
                                Navigation
                            </h3>
                        )}
                        <div className="space-y-1">
                            {mainNavItems.map((item) => (
                                <NavItem
                                    key={item.href}
                                    item={item}
                                    isActive={pathname === item.href}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Game Categories */}
                    {gameCategories.map((category) => (
                        <div key={category.title}>
                            {!collapsed && (
                                <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3 px-2">
                                    {category.title}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {category.games.map((game) => (
                                    <GameItem
                                        key={game.href}
                                        game={game}
                                        isActive={pathname === game.href}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* Coming Soon Section */}
                    {!collapsed && (
                        <div className="mt-8 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/20">
                            <h4 className="text-sm font-semibold text-purple-400 mb-2">Coming Soon</h4>
                            <p className="text-xs text-neutral-400 mb-3">More exciting games are on the way!</p>
                            <div className="space-y-2 text-xs text-neutral-500">
                                <div>• Sports Betting</div>
                                <div>• Live Casino</div>
                                <div>• Tournaments</div>
                                <div>• NFT Games</div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {!collapsed && (
                    <div className="p-4 border-t border-neutral-700/50">
                        <div className="text-xs text-neutral-500 text-center">
                            <div className="mb-1">Provably Fair Gaming</div>
                            <div className="text-blue-400">Powered by Solana</div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default ProfessionalSidebar;