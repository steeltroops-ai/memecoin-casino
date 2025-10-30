/**
 * QuickBetButtons Component Tests
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../../styles/theme';
import { QuickBetButtons } from '../QuickBetButtons';

// Mock theme provider wrapper
const ThemeWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

describe('QuickBetButtons', () => {
    const defaultProps = {
        currentAmount: '10',
        onMultiplierClick: jest.fn(),
        onMaxClick: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders default multiplier buttons', () => {
        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} />
            </ThemeWrapper>
        );

        expect(screen.getByRole('button', { name: '1x' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '2x' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '5x' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '10x' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'MAX' })).toBeInTheDocument();
    });

    it('renders custom multipliers when provided', () => {
        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} customMultipliers={[1, 3, 7]} />
            </ThemeWrapper>
        );

        expect(screen.getByRole('button', { name: '1x' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '3x' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '7x' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: '2x' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: '5x' })).not.toBeInTheDocument();
    });

    it('calls onMultiplierClick when multiplier button is clicked', async () => {
        const user = userEvent.setup();
        const onMultiplierClick = jest.fn();

        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} onMultiplierClick={onMultiplierClick} />
            </ThemeWrapper>
        );

        const button2x = screen.getByRole('button', { name: '2x' });
        await user.click(button2x);

        expect(onMultiplierClick).toHaveBeenCalledWith(2);
    });

    it('calls onMaxClick when MAX button is clicked', async () => {
        const user = userEvent.setup();
        const onMaxClick = jest.fn();

        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} onMaxClick={onMaxClick} />
            </ThemeWrapper>
        );

        const maxButton = screen.getByRole('button', { name: 'MAX' });
        await user.click(maxButton);

        expect(onMaxClick).toHaveBeenCalledTimes(1);
    });

    it('disables all buttons when disabled prop is true', () => {
        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} disabled />
            </ThemeWrapper>
        );

        const buttons = screen.getAllByRole('button');
        buttons.forEach(button => {
            expect(button).toBeDisabled();
        });
    });

    it('disables multiplier buttons that would exceed maxAmount', () => {
        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} currentAmount="20" maxAmount={50} />
            </ThemeWrapper>
        );

        // 20 * 1 = 20 (allowed)
        expect(screen.getByRole('button', { name: '1x' })).not.toBeDisabled();

        // 20 * 2 = 40 (allowed)
        expect(screen.getByRole('button', { name: '2x' })).not.toBeDisabled();

        // 20 * 5 = 100 (exceeds 50, should be disabled)
        expect(screen.getByRole('button', { name: '5x' })).toBeDisabled();

        // 20 * 10 = 200 (exceeds 50, should be disabled)
        expect(screen.getByRole('button', { name: '10x' })).toBeDisabled();
    });

    it('disables MAX button when maxAmount is 0 or negative', () => {
        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} maxAmount={0} />
            </ThemeWrapper>
        );

        expect(screen.getByRole('button', { name: 'MAX' })).toBeDisabled();
    });

    it('does not disable buttons when currentAmount is 0', () => {
        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} currentAmount="0" maxAmount={100} />
            </ThemeWrapper>
        );

        // All multiplier buttons should be enabled when current amount is 0
        expect(screen.getByRole('button', { name: '1x' })).not.toBeDisabled();
        expect(screen.getByRole('button', { name: '2x' })).not.toBeDisabled();
        expect(screen.getByRole('button', { name: '5x' })).not.toBeDisabled();
        expect(screen.getByRole('button', { name: '10x' })).not.toBeDisabled();
    });

    it('handles invalid currentAmount gracefully', () => {
        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} currentAmount="invalid" maxAmount={100} />
            </ThemeWrapper>
        );

        // Should not crash and buttons should be enabled
        expect(screen.getByRole('button', { name: '1x' })).not.toBeDisabled();
        expect(screen.getByRole('button', { name: '2x' })).not.toBeDisabled();
    });

    it('displays Quick Bet label', () => {
        render(
            <ThemeWrapper>
                <QuickBetButtons {...defaultProps} />
            </ThemeWrapper>
        );

        expect(screen.getByText('Quick Bet')).toBeInTheDocument();
    });

    it('does not call handlers when buttons are disabled', async () => {
        const user = userEvent.setup();
        const onMultiplierClick = jest.fn();
        const onMaxClick = jest.fn();

        render(
            <ThemeWrapper>
                <QuickBetButtons
                    {...defaultProps}
                    onMultiplierClick={onMultiplierClick}
                    onMaxClick={onMaxClick}
                    disabled
                />
            </ThemeWrapper>
        );

        const button2x = screen.getByRole('button', { name: '2x' });
        const maxButton = screen.getByRole('button', { name: 'MAX' });

        await user.click(button2x);
        await user.click(maxButton);

        expect(onMultiplierClick).not.toHaveBeenCalled();
        expect(onMaxClick).not.toHaveBeenCalled();
    });
});