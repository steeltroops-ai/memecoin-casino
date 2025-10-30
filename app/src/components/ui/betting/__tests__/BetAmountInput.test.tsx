/**
 * BetAmountInput Component Tests
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../../styles/theme';
import { BetAmountInput } from '../BetAmountInput';

// Mock theme provider wrapper
const ThemeWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

describe('BetAmountInput', () => {
    const defaultProps = {
        value: '',
        onChange: jest.fn(),
        tokenSymbol: 'TEST',
        balance: 100,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders correctly with default props', () => {
        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        expect(input).toBeInTheDocument();
        expect(screen.getByText('TEST')).toBeInTheDocument();
        expect(screen.getByText('Available Balance:')).toBeInTheDocument();
        expect(screen.getByText('100.00 TEST')).toBeInTheDocument();
    });

    it('displays MAX button when balance is provided', () => {
        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} />
            </ThemeWrapper>
        );

        expect(screen.getByRole('button', { name: /max/i })).toBeInTheDocument();
    });

    it('calls onChange when input value changes', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} onChange={onChange} />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        await user.type(input, '10');

        expect(onChange).toHaveBeenCalledWith('1');
        expect(onChange).toHaveBeenCalledWith('10');
    });

    it('prevents invalid characters', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} onChange={onChange} />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        await user.type(input, 'abc');

        expect(onChange).not.toHaveBeenCalled();
    });

    it('allows decimal numbers', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} onChange={onChange} />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        await user.type(input, '10.5');

        expect(onChange).toHaveBeenCalledWith('1');
        expect(onChange).toHaveBeenCalledWith('10');
        expect(onChange).toHaveBeenCalledWith('10.');
        expect(onChange).toHaveBeenCalledWith('10.5');
    });

    it('prevents multiple decimal points', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} value="10.5" onChange={onChange} />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        await user.type(input, '.');

        // Should not call onChange for the second decimal point
        expect(onChange).not.toHaveBeenCalledWith('10.5.');
    });

    it('limits decimal places to 6', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} value="10.123456" onChange={onChange} />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        await user.type(input, '7');

        // Should not call onChange for the 7th decimal place
        expect(onChange).not.toHaveBeenCalledWith('10.1234567');
    });

    it('calls onMaxClick when MAX button is clicked', async () => {
        const user = userEvent.setup();
        const onMaxClick = jest.fn();

        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} onMaxClick={onMaxClick} />
            </ThemeWrapper>
        );

        const maxButton = screen.getByRole('button', { name: /max/i });
        await user.click(maxButton);

        expect(onMaxClick).toHaveBeenCalledTimes(1);
    });

    it('uses balance as max value when onMaxClick is not provided', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} onChange={onChange} balance={50} />
            </ThemeWrapper>
        );

        const maxButton = screen.getByRole('button', { name: /max/i });
        await user.click(maxButton);

        expect(onChange).toHaveBeenCalledWith('50');
    });

    it('displays error message when provided', () => {
        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} error="Invalid amount" />
            </ThemeWrapper>
        );

        expect(screen.getByText('Invalid amount')).toBeInTheDocument();
    });

    it('disables input when loading', () => {
        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} loading />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        expect(input).toBeDisabled();
    });

    it('disables input when disabled prop is true', () => {
        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} disabled />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        expect(input).toBeDisabled();
    });

    it('formats balance display correctly', () => {
        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} balance={1234.56789} tokenSymbol="MEME" />
            </ThemeWrapper>
        );

        expect(screen.getByText('1,234.567890 MEME')).toBeInTheDocument();
    });

    it('handles empty value correctly', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <ThemeWrapper>
                <BetAmountInput {...defaultProps} value="10" onChange={onChange} />
            </ThemeWrapper>
        );

        const input = screen.getByRole('textbox');
        await user.clear(input);

        expect(onChange).toHaveBeenCalledWith('');
    });
});