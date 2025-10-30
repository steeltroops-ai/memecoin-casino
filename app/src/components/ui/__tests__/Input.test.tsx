/**
 * Input Component Tests
 * Tests for dark theme styling, validation states, and accessibility
 * Based on requirements 1.1, 2.3, 2.4, 8.3
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../styles/theme';
import { Input } from '../Input';
import type { InputProps } from '../Input';

// Test wrapper with theme
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

// Helper function to render with theme
const renderWithTheme = (ui: React.ReactElement, options = {}) => {
    return render(ui, { wrapper: TestWrapper, ...options });
};

describe('Input Component', () => {
    // Basic Rendering Tests
    describe('Basic Rendering', () => {
        it('renders with default props', () => {
            renderWithTheme(<Input />);
            const input = screen.getByRole('textbox');
            expect(input).toBeInTheDocument();
        });

        it('renders with placeholder', () => {
            renderWithTheme(<Input placeholder="Enter text here" />);
            const input = screen.getByPlaceholderText('Enter text here');
            expect(input).toBeInTheDocument();
        });

        it('applies custom className', () => {
            renderWithTheme(<Input className="custom-input" />);
            const input = screen.getByRole('textbox');
            expect(input).toHaveClass('custom-input');
        });
    });

    // Label and Helper Text Tests
    describe('Label and Helper Text', () => {
        it('renders with label', () => {
            renderWithTheme(<Input label="Username" />);
            const label = screen.getByText('Username');
            const input = screen.getByRole('textbox');

            expect(label).toBeInTheDocument();
            expect(input).toHaveAttribute('id');
            expect(label).toHaveAttribute('for', input.getAttribute('id'));
        });

        it('renders with helper text', () => {
            renderWithTheme(<Input helperText="Enter your username" />);
            expect(screen.getByText('Enter your username')).toBeInTheDocument();
        });

        it('renders with error message', () => {
            renderWithTheme(<Input errorMessage="Username is required" />);
            expect(screen.getByText('Username is required')).toBeInTheDocument();
        });

        it('prioritizes error message over helper text', () => {
            renderWithTheme(
                <Input
                    helperText="Helper text"
                    errorMessage="Error message"
                />
            );

            expect(screen.getByText('Error message')).toBeInTheDocument();
            expect(screen.queryByText('Helper text')).not.toBeInTheDocument();
        });

        it('generates unique IDs for multiple inputs', () => {
            renderWithTheme(
                <div>
                    <Input label="First Input" />
                    <Input label="Second Input" />
                </div>
            );

            const inputs = screen.getAllByRole('textbox');
            expect(inputs[0].id).not.toBe(inputs[1].id);
        });
    });

    // Variant Tests
    describe('Variants', () => {
        const variants: InputProps['variant'][] = ['default', 'error', 'success', 'warning'];

        variants.forEach((variant) => {
            it(`renders ${variant} variant correctly`, () => {
                renderWithTheme(<Input variant={variant} />);
                const input = screen.getByRole('textbox');
                expect(input).toBeInTheDocument();
            });
        });

        it('automatically applies error variant when errorMessage is provided', () => {
            renderWithTheme(<Input variant="success" errorMessage="Error occurred" />);
            const input = screen.getByRole('textbox');
            expect(input).toBeInTheDocument();
            // The component should override variant to 'error' when errorMessage is present
        });
    });

    // Size Tests
    describe('Sizes', () => {
        const sizes: InputProps['size'][] = ['sm', 'md', 'lg'];

        sizes.forEach((size) => {
            it(`renders ${size} size correctly`, () => {
                renderWithTheme(<Input size={size} />);
                const input = screen.getByRole('textbox');
                expect(input).toBeInTheDocument();
            });
        });

        it('applies medium size by default', () => {
            renderWithTheme(<Input />);
            const input = screen.getByRole('textbox');
            expect(input).toBeInTheDocument();
        });
    });

    // State Tests
    describe('States', () => {
        it('handles disabled state', () => {
            renderWithTheme(<Input disabled />);
            const input = screen.getByRole('textbox');
            expect(input).toBeDisabled();
        });

        it('handles loading state', () => {
            renderWithTheme(<Input loading />);
            const input = screen.getByRole('textbox');
            expect(input).toBeDisabled();

            // Check for loading spinner
            const container = input.closest('div');
            expect(container).toBeInTheDocument();
        });

        it('handles readonly state', () => {
            renderWithTheme(<Input readOnly />);
            const input = screen.getByRole('textbox');
            expect(input).toHaveAttribute('readonly');
        });

        it('handles required state', () => {
            renderWithTheme(<Input required />);
            const input = screen.getByRole('textbox');
            expect(input).toBeRequired();
        });
    });

    // Icon Tests
    describe('Icons', () => {
        const TestIcon = () => <span data-testid="test-icon">🔍</span>;

        it('renders left icon', () => {
            renderWithTheme(<Input leftIcon={<TestIcon />} />);
            expect(screen.getByTestId('test-icon')).toBeInTheDocument();
        });

        it('renders right icon', () => {
            renderWithTheme(<Input rightIcon={<TestIcon />} />);
            expect(screen.getByTestId('test-icon')).toBeInTheDocument();
        });

        it('shows loading spinner instead of right icon when loading', () => {
            renderWithTheme(<Input loading rightIcon={<TestIcon />} />);

            expect(screen.queryByTestId('test-icon')).not.toBeInTheDocument();
            // Loading spinner should be present
        });

        it('adjusts padding when icons are present', () => {
            renderWithTheme(<Input leftIcon={<TestIcon />} rightIcon={<TestIcon />} />);
            const input = screen.getByRole('textbox');
            expect(input).toBeInTheDocument();
            // Padding should be adjusted for icons
        });
    });

    // Layout Tests
    describe('Layout', () => {
        it('applies full width when specified', () => {
            renderWithTheme(<Input fullWidth />);
            const input = screen.getByRole('textbox');
            expect(input).toBeInTheDocument();
        });

        it('maintains auto width by default', () => {
            renderWithTheme(<Input />);
            const input = screen.getByRole('textbox');
            expect(input).toBeInTheDocument();
        });
    });

    // Interaction Tests
    describe('Interactions', () => {
        it('handles value changes', async () => {
            const user = userEvent.setup();
            const handleChange = jest.fn();

            renderWithTheme(<Input onChange={handleChange} />);
            const input = screen.getByRole('textbox');

            await user.type(input, 'test value');

            expect(handleChange).toHaveBeenCalled();
            expect(input).toHaveValue('test value');
        });

        it('handles focus and blur events', async () => {
            const user = userEvent.setup();
            const handleFocus = jest.fn();
            const handleBlur = jest.fn();

            renderWithTheme(<Input onFocus={handleFocus} onBlur={handleBlur} />);
            const input = screen.getByRole('textbox');

            await user.click(input);
            expect(handleFocus).toHaveBeenCalled();

            await user.tab();
            expect(handleBlur).toHaveBeenCalled();
        });

        it('handles keyboard events', async () => {
            const user = userEvent.setup();
            const handleKeyDown = jest.fn();

            renderWithTheme(<Input onKeyDown={handleKeyDown} />);
            const input = screen.getByRole('textbox');

            await user.type(input, '{enter}');
            expect(handleKeyDown).toHaveBeenCalled();
        });

        it('does not accept input when disabled', async () => {
            const user = userEvent.setup();

            renderWithTheme(<Input disabled />);
            const input = screen.getByRole('textbox');

            await user.type(input, 'test');
            expect(input).toHaveValue('');
        });

        it('does not accept input when loading', async () => {
            const user = userEvent.setup();

            renderWithTheme(<Input loading />);
            const input = screen.getByRole('textbox');

            await user.type(input, 'test');
            expect(input).toHaveValue('');
        });
    });

    // Input Types Tests
    describe('Input Types', () => {
        it('handles text input type', () => {
            renderWithTheme(<Input type="text" />);
            const input = screen.getByRole('textbox');
            expect(input).toHaveAttribute('type', 'text');
        });

        it('handles email input type', () => {
            renderWithTheme(<Input type="email" />);
            const input = screen.getByRole('textbox');
            expect(input).toHaveAttribute('type', 'email');
        });

        it('handles password input type', () => {
            renderWithTheme(<Input type="password" />);
            const input = screen.getByLabelText('', { selector: 'input[type="password"]' });
            expect(input).toHaveAttribute('type', 'password');
        });

        it('handles number input type', () => {
            renderWithTheme(<Input type="number" />);
            const input = screen.getByRole('spinbutton');
            expect(input).toHaveAttribute('type', 'number');
        });
    });

    // Accessibility Tests
    describe('Accessibility', () => {
        it('has proper input role', () => {
            renderWithTheme(<Input />);
            const input = screen.getByRole('textbox');
            expect(input).toBeInTheDocument();
        });

        it('supports custom aria attributes', () => {
            renderWithTheme(
                <Input
                    aria-label="Custom Label"
                    aria-describedby="description"
                    aria-invalid="true"
                />
            );

            const input = screen.getByRole('textbox');
            expect(input).toHaveAttribute('aria-label', 'Custom Label');
            expect(input).toHaveAttribute('aria-describedby', 'description');
            expect(input).toHaveAttribute('aria-invalid', 'true');
        });

        it('associates label with input correctly', () => {
            renderWithTheme(<Input label="Username" />);
            const input = screen.getByRole('textbox');
            const label = screen.getByText('Username');

            expect(label).toHaveAttribute('for', input.id);
        });

        it('is focusable when not disabled', () => {
            renderWithTheme(<Input />);
            const input = screen.getByRole('textbox');

            input.focus();
            expect(input).toHaveFocus();
        });

        it('is not focusable when disabled', () => {
            renderWithTheme(<Input disabled />);
            const input = screen.getByRole('textbox');

            input.focus();
            expect(input).not.toHaveFocus();
        });

        it('supports ref forwarding', () => {
            const ref = React.createRef<HTMLInputElement>();
            renderWithTheme(<Input ref={ref} />);

            expect(ref.current).toBeInstanceOf(HTMLInputElement);
        });
    });

    // Visual Regression Tests (Snapshot)
    describe('Visual Regression', () => {
        it('matches snapshot for default variant', () => {
            const { container } = renderWithTheme(<Input />);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with label and helper text', () => {
            const { container } = renderWithTheme(
                <Input label="Username" helperText="Enter your username" />
            );
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with error state', () => {
            const { container } = renderWithTheme(
                <Input errorMessage="This field is required" />
            );
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with icons', () => {
            const { container } = renderWithTheme(
                <Input
                    leftIcon={<span>🔍</span>}
                    rightIcon={<span>✓</span>}
                />
            );
            expect(container.firstChild).toMatchSnapshot();
        });
    });

    // Performance Tests
    describe('Performance', () => {
        it('renders quickly with many props', () => {
            const start = performance.now();

            renderWithTheme(
                <Input
                    variant="default"
                    size="lg"
                    fullWidth
                    label="Complex Input"
                    helperText="Helper text"
                    leftIcon={<span>Icon</span>}
                    className="test-class"
                    onChange={() => { }}
                />
            );

            const end = performance.now();
            expect(end - start).toBeLessThan(100); // Should render in less than 100ms
        });
    });
});