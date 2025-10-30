import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PublicKey } from '@solana/web3.js';
import { RouletteGame } from '../RouletteGame';
import { Pool } from '../../../types/memecoin_casino';

// Mock the hooks
jest.mock('../../../hooks/useCasinoProgram', () => ({
    useCasinoProgram: () => ({
        placeBet: jest.fn(),
        resolveBet: jest.fn(),
        getBet: jest.fn(),
        isReady: true
    })
}));

jest.mock('../../../hooks/useTokenBalance', () => ({
    useTokenBalance: () => ({
        balance: 1000000000, // 1 token in lamports
        refreshBalance: jest.fn()
    })
}));

jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: true,
        publicKey: new PublicKey('11111111111111111111111111111112')
    })
}));

jest.mock('../../../hooks/useProgram', () => ({
    useProgram: () => ({
        programId: new PublicKey('11111111111111111111111111111112')
    })
}));

jest.mock('../../../utils/accounts', () => ({
    getBetAddress: () => [new PublicKey('11111111111111111111111111111112'), 255]
}));

const mockPool: Pool = {
    authority: '11111111111111111111111111111112',
    tokenMint: '11111111111111111111111111111112',
    tokenVault: '11111111111111111111111111111112',
    totalLiquidity: 100000000000, // 100 tokens
    activeBets: 0,
    houseEdge: 200, // 2%
    totalVolume: 0,
    totalProfit: 0,
    betCount: 0,
    createdAt: Date.now(),
    bump: 255
};

const mockPoolAddress = new PublicKey('11111111111111111111111111111112');

describe('RouletteGame', () => {
    it('renders roulette game interface', () => {
        render(
            <RouletteGame
                pool={mockPool}
                poolAddress={mockPoolAddress}
            />
        );

        expect(screen.getByText('Roulette')).toBeInTheDocument();
        expect(screen.getByText('Wheel')).toBeInTheDocument();
        expect(screen.getByText('Choose your bet:')).toBeInTheDocument();
    });

    it('displays betting options', () => {
        render(
            <RouletteGame
                pool={mockPool}
                poolAddress={mockPoolAddress}
            />
        );

        expect(screen.getByText('RED')).toBeInTheDocument();
        expect(screen.getByText('BLACK')).toBeInTheDocument();
        expect(screen.getByText('EVEN')).toBeInTheDocument();
        expect(screen.getByText('ODD')).toBeInTheDocument();
        expect(screen.getByText('SPECIFIC NUMBER')).toBeInTheDocument();
    });

    it('shows payout table', () => {
        render(
            <RouletteGame
                pool={mockPool}
                poolAddress={mockPoolAddress}
            />
        );

        expect(screen.getByText('Payout Table:')).toBeInTheDocument();
        expect(screen.getByText('Red/Black:')).toBeInTheDocument();
        expect(screen.getByText('Even/Odd:')).toBeInTheDocument();
        expect(screen.getByText('Single Number:')).toBeInTheDocument();
    });

    it('allows bet type selection', () => {
        render(
            <RouletteGame
                pool={mockPool}
                poolAddress={mockPoolAddress}
            />
        );

        const redButton = screen.getByText('RED').closest('button');
        const blackButton = screen.getByText('BLACK').closest('button');

        expect(redButton).toBeInTheDocument();
        expect(blackButton).toBeInTheDocument();

        if (redButton) {
            fireEvent.click(redButton);
            expect(redButton).toHaveClass('border-red-500');
        }

        if (blackButton) {
            fireEvent.click(blackButton);
            expect(blackButton).toHaveClass('border-gray-400');
        }
    });

    it('shows number input when number bet is selected', () => {
        render(
            <RouletteGame
                pool={mockPool}
                poolAddress={mockPoolAddress}
            />
        );

        const numberButton = screen.getByText('SPECIFIC NUMBER').closest('button');

        if (numberButton) {
            fireEvent.click(numberButton);
            expect(screen.getByText('Choose number (0-36):')).toBeInTheDocument();
            expect(screen.getByDisplayValue('1')).toBeInTheDocument();
        }
    });

    it('displays bet amount input', () => {
        render(
            <RouletteGame
                pool={mockPool}
                poolAddress={mockPoolAddress}
            />
        );

        expect(screen.getByPlaceholderText('0.00')).toBeInTheDocument();
        expect(screen.getByText('Balance: 1.0000')).toBeInTheDocument();
    });

    it('shows quick bet buttons', () => {
        render(
            <RouletteGame
                pool={mockPool}
                poolAddress={mockPoolAddress}
            />
        );

        expect(screen.getByText('25%')).toBeInTheDocument();
        expect(screen.getByText('50%')).toBeInTheDocument();
        expect(screen.getByText('MAX')).toBeInTheDocument();
    });

    it('displays game info', () => {
        render(
            <RouletteGame
                pool={mockPool}
                poolAddress={mockPoolAddress}
            />
        );

        expect(screen.getByText('House Edge: 2.0%')).toBeInTheDocument();
        expect(screen.getByText('Pool Liquidity: 100.00 tokens')).toBeInTheDocument();
    });
});