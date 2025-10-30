import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { WalletButton } from '../WalletButton';

// Mock the wallet context
jest.mock('../WalletProvider', () => ({
  useWalletContext: () => ({
    connection: {},
    endpoint: 'https://api.devnet.solana.com',
  }),
}));

describe('WalletButton', () => {
  beforeEach(() => {
    // Mock window.solana
    Object.defineProperty(window, 'solana', {
      value: undefined,
      writable: true,
    });
  });

  it('renders wallet selection button when wallet is not connected', () => {
    render(<WalletButton />);

    // The component renders a "Select Wallet" button when no wallet is connected
    expect(screen.getByText('Select Wallet')).toBeInTheDocument();
  });

  it('shows wallet dropdown when rendered', () => {
    render(<WalletButton />);

    // Check that the wallet dropdown is present
    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(screen.getByText('Select Wallet')).toBeInTheDocument();
  });
});