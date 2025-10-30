import React from 'react';
import { render, screen } from '@testing-library/react';
import { DiceGame } from '../DiceGame';
import { PublicKey } from '@solana/web3.js';

// Mock the hooks
jest.mock('../../../hooks/useCasinoProgram', () => ({
  useCasinoProgram: () => ({
    placeBet: jest.fn(),
    resolveBet: jest.fn(),
    getBet: jest.fn(),
    isReady: true,
  }),
}));

jest.mock('../../../hooks/useProgram', () => ({
  useProgram: () => ({
    programId: new PublicKey('Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS'),
  }),
}));

jest.mock('../../../hooks/useTokenBalance', () => ({
  useTokenBalance: () => ({
    balance: 1000000000, // 1 token
    refreshBalance: jest.fn(),
  }),
}));

jest.mock('@solana/wallet-adapter-react', () => ({
  useWallet: () => ({
    connected: true,
    publicKey: new PublicKey('So11111111111111111111111111111111111111112'),
  }),
}));

jest.mock('../../../utils/accounts', () => ({
  getBetAddress: jest.fn(() => [new PublicKey('So11111111111111111111111111111111111111112'), 1]),
}));

const mockPool = {
  authority: 'test-authority',
  tokenMint: 'So11111111111111111111111111111111111111112',
  tokenVault: 'test-vault',
  totalLiquidity: 100000000000, // 100 tokens
  activeBets: 0,
  houseEdge: 200, // 2%
  totalVolume: 0,
  totalProfit: 0,
  betCount: 0,
  createdAt: Date.now(),
  bump: 1,
};

const mockPoolAddress = new PublicKey('So11111111111111111111111111111111111111112');

describe('DiceGame', () => {
  it('renders dice game interface', () => {
    render(
      <DiceGame
        pool={mockPool}
        poolAddress={mockPoolAddress}
      />
    );

    // Check if the main elements are rendered
    expect(screen.getByText('Dice')).toBeInTheDocument();
    expect(screen.getByText('Roll')).toBeInTheDocument();
    expect(screen.getByText('Choose target number:')).toBeInTheDocument();
    expect(screen.getByText('Probability visualization:')).toBeInTheDocument();
  });

  it('displays target number buttons', () => {
    render(
      <DiceGame
        pool={mockPool}
        poolAddress={mockPoolAddress}
      />
    );

    // Check if all target numbers are displayed as buttons
    for (let i = 2; i <= 12; i++) {
      expect(screen.getByRole('button', { name: i.toString() })).toBeInTheDocument();
    }
  });

  it('displays over/under options', () => {
    render(
      <DiceGame
        pool={mockPool}
        poolAddress={mockPoolAddress}
      />
    );

    expect(screen.getByText(/Over 7/)).toBeInTheDocument();
    expect(screen.getByText(/Under 7/)).toBeInTheDocument();
  });
});