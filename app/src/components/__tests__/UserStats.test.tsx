import React from 'react';
import { render, screen } from '@testing-library/react';
import { UserStats } from '../UserStats';

// Mock the wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: false,
        publicKey: null,
    }),
}));

// Mock the casino program hook
jest.mock('../../hooks/useCasinoProgram', () => ({
    useCasinoProgram: () => ({
        getPlayerBets: jest.fn().mockResolvedValue([]),
        isReady: false,
    }),
}));

// Mock the utils
jest.mock('../../utils', () => ({
    formatTokenAmount: (amount) => amount.toString(),
    formatNumber: (num) => num.toString(),
}));

describe('UserStats', () => {
    it('renders wallet connection prompt when not connected', () => {
        render(<UserStats />);

        expect(screen.getByText('User Statistics')).toBeInTheDocument();
        expect(screen.getByText('Connect your wallet to view your statistics')).toBeInTheDocument();
    });

    it('applies custom className', () => {
        const { container } = render(<UserStats className="custom-class" />);

        expect(container.firstChild).toHaveClass('custom-class');
    });
});