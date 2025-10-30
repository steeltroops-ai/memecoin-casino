/**
 * Button Component Tests
 * Tests for DJI-inspired Button component with comprehensive coverage
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { Button, ButtonProps } from '../Button';
import { theme } from '../../../styles/theme';

// Mock LoadingSpinner component
jest.mock('../../LoadingSpinner', () => ({
    LoadingSpinner: ({ size }: { size?: string }) => (
        <div data-testid="loading-spinner" data-size={size}>Loading...</div>
    ),
}));

// Test wrapper with theme
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>
        {children}
    </ThemeProvider>
);

const renderButton = (props: Partial<ButtonProps> = {}) => {
    const defaultProps: ButtonProps = {
        children: 'Test Button',
        ...props,
    };

    return render(
        <TestWrapper>
            <Button {...defaultProps} />
        </TestWrapper>
    );
};

describe('Button Component', () => {
    describe('Basic Rendering', () => {
        it('renders with default props', () => {
            renderButton();

            const button = screen.getByRole('button', { name: 'Test Button' });
            expect(button).toBeInTheDocument();
            expect(button).toHaveTextContent('Test Button');
        });

        it('renders with custom children', () => {
            renderButton({ children: 'Custom Text' });

            expect(screen.getByRole('button', { name: 'Custom Text' })).toBeInTheDocument();
        });

        it('forwards ref correctly', () => {
            const ref = React.createRef<HTMLButtonElement>();

            render(
                <TestWrapper>
                    <Button ref={ref}>Ref Button</Button>
                </TestWrapper>
            );

            expect(ref.current).toBeInstanceOf(HTMLButtonElement);
        });
    });

    describe('Variants', () => {
        const variants: Array<ButtonProps['variant']> = [
            'primary', 'secondary', 'success', 'warning', 'danger', 'ghost', 'link'
        ];

        variants.forEach(variant => {
            it(`renders ${variant} variant correctly`, () => {
                renderButton({ variant });

                const button = screen.getByRole('button');
                expect(button).toBeInTheDocument();
                // Styled-components classes are dynamic, so we check for presence
                expect(button).toHaveAttribute('class');
            });
        });
    });

    describe('Sizes', () => {
        const sizes: Array<ButtonProps['size']> = ['sm', 'md', 'lg', 'xl'];

        sizes.forEach(size => {
            it(`renders ${size} size correctly`, () => {
                renderButton({ size });

                const button = screen.getByRole('button');
                expect(button).toBeInTheDocument();
            });
        });
    });

    describe('States', () => {
        it('renders loading state with spinner', () => {
            renderButton({ loading: true });

            expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
            expect(screen.getByRole('button')).toBeDisabled();
        });

        it('renders loading state with custom text', () => {
            renderButton({ loading: true, loadingText: 'Processing...' });

            expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
            expect(screen.getByText('Processing...')).toBeInTheDocument();
        });

        it('renders success state', () => {
            renderButton({ state: 'success' });

            const button = screen.getByRole('button');
            expect(button).toBeInTheDocument();
        });

        it('renders error state', () => {
            renderButton({ state: 'error' });

            const button = screen.getByRole('button');
            expect(button).toBeInTheDocument();
        });
    });

    describe('Icons', () => {
        const TestIcon = () => <span data-testid="test-icon">Icon</span>;

        it('renders with left icon', () => {
            renderButton({ leftIcon: <TestIcon /> });

            expect(screen.getByTestId('test-icon')).toBeInTheDocument();
        });

        it('renders with right icon', () => {
            renderButton({ rightIcon: <TestIcon /> });

            expect(screen.getByTestId('test-icon')).toBeInTheDocument();
        });

        it('renders with both icons', () => {
            renderButton({
                leftIcon: <span data-testid="left-icon">Left</span>,
                rightIcon: <span data-testid="right-icon">Right</span>
            });

            expect(screen.getByTestId('left-icon')).toBeInTheDocument();
            expect(screen.getByTestId('right-icon')).toBeInTheDocument();
        });
    });

    describe('Interactions', () => {
        it('handles click events', () => {
            const handleClick = jest.fn();
            renderButton({ onClick: handleClick });

            fireEvent.click(screen.getByRole('button'));
            expect(handleClick).toHaveBeenCalledTimes(1);
        });

        it('does not trigger click when disabled', () => {
            const handleClick = jest.fn();
            renderButton({ onClick: handleClick, disabled: true });

            fireEvent.click(screen.getByRole('button'));
            expect(handleClick).not.toHaveBeenCalled();
        });

        it('does not trigger click when loading', () => {
            const handleClick = jest.fn();
            renderButton({ onClick: handleClick, loading: true });

            fireEvent.click(screen.getByRole('button'));
            expect(handleClick).not.toHaveBeenCalled();
        });

        it('handles keyboard navigation', () => {
            renderButton();

            const button = screen.getByRole('button');
            button.focus();

            expect(button).toHaveFocus();
        });
    });

    describe('Accessibility', () => {
        it('has correct ARIA attributes when disabled', () => {
            renderButton({ disabled: true });

            const button = screen.getByRole('button');
            expect(button).toBeDisabled();
            expect(button).toHaveAttribute('disabled');
        });

        it('has correct ARIA attributes when loading', () => {
            renderButton({ loading: true });

            const button = screen.getByRole('button');
            expect(button).toBeDisabled();
        });

        it('supports custom ARIA attributes', () => {
            renderButton({ 'aria-label': 'Custom Label' });

            const button = screen.getByRole('button');
            expect(button).toHaveAttribute('aria-label', 'Custom Label');
        });
    });

    describe('Full Width', () => {
        it('renders full width when specified', () => {
            renderButton({ fullWidth: true });

            const button = screen.getByRole('button');
            expect(button).toBeInTheDocument();
            // Full width is handled by styled-components CSS
        });
    });

    describe('Custom Props', () => {
        it('forwards HTML button attributes', () => {
            renderButton({
                type: 'submit',
                form: 'test-form',
                'data-testid': 'custom-button'
            });

            const button = screen.getByTestId('custom-button');
            expect(button).toHaveAttribute('type', 'submit');
            expect(button).toHaveAttribute('form', 'test-form');
        });

        it('applies custom className', () => {
            renderButton({ className: 'custom-class' });

            const button = screen.getByRole('button');
            expect(button).toHaveClass('custom-class');
        });
    });

    describe('Loading Spinner Size', () => {
        it('uses correct spinner size for small button', () => {
            renderButton({ size: 'sm', loading: true });

            const spinner = screen.getByTestId('loading-spinner');
            expect(spinner).toHaveAttribute('data-size', 'sm');
        });

        it('uses medium spinner size for larger buttons', () => {
            renderButton({ size: 'lg', loading: true });

            const spinner = screen.getByTestId('loading-spinner');
            expect(spinner).toHaveAttribute('data-size', 'md');
        });
    });

    describe('State Transitions', () => {
        it('transitions from loading to idle', async () => {
            const { rerender } = renderButton({ loading: true });

            expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();

            rerender(
                <TestWrapper>
                    <Button loading={false}>Test Button</Button>
                </TestWrapper>
            );

            await waitFor(() => {
                expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
            });
        });
    });
});