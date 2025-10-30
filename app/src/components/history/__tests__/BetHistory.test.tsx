import React from 'react';
import { render, screen } from '@testing-library/react';
import { BetHistory } from '../BetHistory';

// Mock the wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: false,
        publicKey: null,
    }),
}));

// Mock the casino program hook
jest.mock('../../../hooks/useCasinoProgram', () => ({
    useCasinoProgram: () => ({
        getPlayerBets: jest.fn().mockResolvedValue([]),
        isReady: true,
    }),
}));

describe('BetHistory', () => {
    it('renders connect wallet message when not connected', () => {
        render(<BetHistory />);

        expect(screen.getByText('Bet History')).toBeInTheDocument();
        expect(screen.getByText('Connect your wallet to view bet history')).toBeInTheDocument();
    });

    it('renders with custom className', () => {
        const { container } = render(<BetHistory className="custom-class" />);

        expect(container.firstChild).toHaveClass('custom-class');
    });
});