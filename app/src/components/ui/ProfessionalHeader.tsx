'use client';

import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

interface ProfessionalHeaderProps {
    sidebarCollapsed: boolean;
    onToggleSidebar: () => void;
}

const ProfessionalHeader: React.FC<ProfessionalHeaderProps> = ({
    sidebarCollapsed,
    onToggleSidebar
}) => {
    const { connected, publicKey } = useWallet();
    const [balance, setBalance] = useState(10000);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const MenuIcon = () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
        </svg>
    );

    const BellIcon = () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
        </svg>
    );

    const SearchIcon = () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
        </svg>
    );

    const UserIcon = () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
        </svg>
    );

    return (
        <header className={`fixed top-0 right-0 z-40 transition-all duration-300 ${sidebarCollapsed ? 'left-16' : 'left-72'
            } ${isScrolled ? 'bg-neutral-900/95 backdrop-blur-xl border-b border-neutral-700/50' : 'bg-transparent'}`}>
            <div className="flex items-center justify-between h-16 px-6">

                {/* Left Section */}
                <div className="flex items-center space-x-4">
                    {/* Mobile Menu Button */}
                    <button
                        onClick={onToggleSidebar}
                        className="lg:hidden p-2 rounded-lg bg-neutral-800/50 hover:bg-neutral-700/50 text-neutral-400 hover:text-white transition-all duration-300"
                    >
                        <MenuIcon />
                    </button>

                    {/* Search Bar */}
                    <div className="hidden md:flex items-center space-x-3 bg-neutral-800/50 backdrop-blur-sm rounded-xl px-4 py-2 border border-neutral-700/50 focus-within:border-blue-500/50 transition-all duration-300">
                        <SearchIcon />
                        <input
                            type="text"
                            placeholder="Search games..."
                            className="bg-transparent text-white placeholder-neutral-400 outline-none w-64"
                        />
                    </div>
                </div>

                {/* Center Section - Game Status */}
                <div className="hidden lg:flex items-center space-x-6">
                    <div className="flex items-center space-x-2 text-sm">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-neutral-400">Live Games:</span>
                        <span className="text-white font-semibold">1,247</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                        <span className="text-neutral-400">Online:</span>
                        <span className="text-white font-semibold">12,847</span>
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center space-x-4">

                    {/* Balance Display */}
                    {connected && (
                        <div className="hidden sm:flex items-center space-x-3 bg-gradient-to-r from-blue-500/10 to-blue-600/10 border border-blue-500/20 rounded-xl px-4 py-2">
                            <div className="text-sm">
                                <div className="text-neutral-400 text-xs">Balance</div>
                                <div className="text-white font-bold">{balance.toLocaleString()} COINS</div>
                            </div>
                        </div>
                    )}

                    {/* Notifications */}
                    <button className="relative p-2 rounded-lg bg-neutral-800/50 hover:bg-neutral-700/50 text-neutral-400 hover:text-white transition-all duration-300">
                        <BellIcon />
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    </button>

                    {/* User Menu */}
                    {connected && (
                        <div className="flex items-center space-x-3">
                            <div className="hidden sm:block text-right text-sm">
                                <div className="text-white font-medium">Player</div>
                                <div className="text-neutral-400 text-xs">
                                    {publicKey?.toString().slice(0, 4)}...{publicKey?.toString().slice(-4)}
                                </div>
                            </div>
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                <UserIcon />
                            </div>
                        </div>
                    )}

                    {/* Wallet Connection */}
                    <div className="relative">
                        <WalletMultiButton className={`${connected
                                ? 'btn-secondary !px-4 !py-2 !text-sm'
                                : 'btn-primary !px-6 !py-2.5 !text-sm'
                            } transform transition-all duration-300 hover:scale-105`} />
                        {!connected && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Search Bar */}
            <div className="md:hidden px-6 pb-4">
                <div className="flex items-center space-x-3 bg-neutral-800/50 backdrop-blur-sm rounded-xl px-4 py-2 border border-neutral-700/50 focus-within:border-blue-500/50 transition-all duration-300">
                    <SearchIcon />
                    <input
                        type="text"
                        placeholder="Search games..."
                        className="bg-transparent text-white placeholder-neutral-400 outline-none flex-1"
                    />
                </div>
            </div>
        </header>
    );
};

export default ProfessionalHeader;