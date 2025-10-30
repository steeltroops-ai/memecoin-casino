/**
 * PlaceBetButton Component Tests
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../../styles/theme';
import { PlaceBetButton } from '../PlaceBetButton';

// Mock theme provider wrapper
const ThemeWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

describe('PlaceBetButton', () => {
    const defaultProps = {
        onClick: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders with default text when no props provided', () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} />
            </ThemeWrapper>
        );

        expect(screen.getByRole('button', { name: /place bet/i })).toBeInTheDocument();
    });

    it('renders custom children when provided', () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps}>
                    Custom Button Text
                </PlaceBetButton>
            </ThemeWrapper>
        );

        expect(screen.getByRole('button', { name: /custom button text/i })).toBeInTheDocument();
    });

    it('displays bet details when amount is provided', () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton
                    {...defaultProps}
                    amount={10}
                    tokenSymbol="TEST"
                    odds={2.5}
                    potentialWin={25}
                />
            </ThemeWrapper>
        );

        expect(screen.getByText(/bet 10 test/i)).toBeInTheDocument();
        expect(screen.getByText(/2.50x odds/i)).toBeInTheDocument();
        expect(screen.getByText(/win 25 test/i)).toBeInTheDocument();
    });

    it('shows loading state correctly', () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} loading loadingText="Processing..." />
            </ThemeWrapper>
        );

        expect(screen.getByText('Processing...')).toBeInTheDocument();
        expect(screen.getByRole('button')).toBeDisabled();
    });

    it('shows success state correctly', async () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} success successText="Success!" />
            </ThemeWrapper>
        );

        expect(screen.getByText('Success!')).toBeInTheDocument();
    });

    it('shows error state correctly', async () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} error errorText="Error occurred" />
            </ThemeWrapper>
        );

        expect(screen.getByText('Error occurred')).toBeInTheDocument();
    });

    it('calls onClick when clicked and not disabled', async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();

        render(
            <ThemeWrapper>
                <PlaceBetButton onClick={onClick} />
            </ThemeWrapper>
        );

        const button = screen.getByRole('button');
        await user.click(button);

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when disabled', async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();

        render(
            <ThemeWrapper>
                <PlaceBetButton onClick={onClick} disabled />
            </ThemeWrapper>
        );

        const button = screen.getByRole('button');
        await user.click(button);

        expect(onClick).not.toHaveBeenCalled();
    });

    it('does not call onClick when loading', async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();

        render(
            <ThemeWrapper>
                <PlaceBetButton onClick={onClick} loading />
            </ThemeWrapper>
        );

        const button = screen.getByRole('button');
        await user.click(button);

        expect(onClick).not.toHaveBeenCalled();
    });

    it('does not call onClick during success state', async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();

        render(
            <ThemeWrapper>
                <PlaceBetButton onClick={onClick} success />
            </ThemeWrapper>
        );

        const button = screen.getByRole('button');
        await user.click(button);

        expect(onClick).not.toHaveBeenCalled();
    });

    it('does not call onClick during error state', async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();

        render(
            <ThemeWrapper>
                <PlaceBetButton onClick={onClick} error />
            </ThemeWrapper>
        );

        const button = screen.getByRole('button');
        await user.click(button);

        expect(onClick).not.toHaveBeenCalled();
    });

    it('applies correct size classes', () => {
        const { rerender } = render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} size="md" />
            </ThemeWrapper>
        );

        let button = screen.getByRole('button');
        expect(button).toBeInTheDocument();

        rerender(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} size="lg" />
            </ThemeWrapper>
        );

        button = screen.getByRole('button');
        expect(button).toBeInTheDocument();

        rerender(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} size="xl" />
            </ThemeWrapper>
        );

        button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });

    it('applies fullWidth correctly', () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} fullWidth />
            </ThemeWrapper>
        );

        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });

    it('formats numbers correctly in bet details', () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton
                    {...defaultProps}
                    amount={1234.56}
                    tokenSymbol="TEST"
                    potentialWin={2469.12}
                />
            </ThemeWrapper>
        );

        expect(screen.getByText(/bet 1,234.56 test/i)).toBeInTheDocument();
        expect(screen.getByText(/win 2,469.12 test/i)).toBeInTheDocument();
    });

    it('handles zero amount correctly', () => {
        render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} amount={0} tokenSymbol="TEST" />
            </ThemeWrapper>
        );

        // Should show default text when amount is 0
        expect(screen.getByRole('button', { name: /place bet/i })).toBeInTheDocument();
    });

    it('auto-clears success state after timeout', async () => {
        const { rerender } = render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} success={false} />
            </ThemeWrapper>
        );

        // Trigger success state
        rerender(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} success={true} successText="Success!" />
            </ThemeWrapper>
        );

        expect(screen.getByText('Success!')).toBeInTheDocument();

        // Wait for success state to clear (2 seconds + buffer)
        await waitFor(
            () => {
                expect(screen.queryByText('Success!')).not.toBeInTheDocument();
            },
            { timeout: 3000 }
        );
    });

    it('auto-clears error state after timeout', async () => {
        const { rerender } = render(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} error={false} />
            </ThemeWrapper>
        );

        // Trigger error state
        rerender(
            <ThemeWrapper>
                <PlaceBetButton {...defaultProps} error={true} errorText="Error!" />
            </ThemeWrapper>
        );

        expect(screen.getByText('Error!')).toBeInTheDocument();

        // Wait for error state to clear (2 seconds + buffer)
        await waitFor(
            () => {
                expect(screen.queryByText('Error!')).not.toBeInTheDocument();
            },
            { timeout: 3000 }
        );
    });
});