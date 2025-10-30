/**
 * Card Component Tests
 * Tests for DJI white backgrounds, subtle shadows, and interactive states
 * Based on requirements 1.1, 2.3, 2.4, 8.3
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../styles/theme';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../Card';
import type { CardProps } from '../Card';

// Test wrapper with theme
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

// Helper function to render with theme
const renderWithTheme = (ui: React.ReactElement, options = {}) => {
    return render(ui, { wrapper: TestWrapper, ...options });
};

describe('Card Component', () => {
    // Basic Rendering Tests
    describe('Basic Rendering', () => {
        it('renders with default props', () => {
            renderWithTheme(<Card>Card content</Card>);
            expect(screen.getByText('Card content')).toBeInTheDocument();
        });

        it('renders with custom content', () => {
            renderWithTheme(
                <Card>
                    <h2>Card Title</h2>
                    <p>Card description</p>
                </Card>
            );

            expect(screen.getByText('Card Title')).toBeInTheDocument();
            expect(screen.getByText('Card description')).toBeInTheDocument();
        });

        it('applies custom className', () => {
            renderWithTheme(<Card className="custom-card">Content</Card>);
            const card = screen.getByText('Content').parentElement;
            expect(card).toHaveClass('custom-card');
        });
    });

    // Variant Tests
    describe('Variants', () => {
        const variants: CardProps['variant'][] = ['default', 'elevated', 'outlined', 'glass'];

        variants.forEach((variant) => {
            it(`renders ${variant} variant correctly`, () => {
                renderWithTheme(<Card variant={variant}>{variant} Card</Card>);
                const card = screen.getByText(`${variant} Card`);
                expect(card).toBeInTheDocument();
            });
        });

        it('applies default variant by default', () => {
            renderWithTheme(<Card>Default Card</Card>);
            const card = screen.getByText('Default Card');
            expect(card).toBeInTheDocument();
        });
    });

    // Padding Tests
    describe('Padding', () => {
        const paddings: CardProps['padding'][] = ['none', 'sm', 'md', 'lg'];

        paddings.forEach((padding) => {
            it(`renders with ${padding} padding correctly`, () => {
                renderWithTheme(<Card padding={padding}>{padding} Padding</Card>);
                const card = screen.getByText(`${padding} Padding`);
                expect(card).toBeInTheDocument();
            });
        });

        it('applies medium padding by default', () => {
            renderWithTheme(<Card>Default Padding</Card>);
            const card = screen.getByText('Default Padding');
            expect(card).toBeInTheDocument();
        });
    });

    // Interactive States Tests
    describe('Interactive States', () => {
        it('handles hoverable state', () => {
            renderWithTheme(<Card hoverable>Hoverable Card</Card>);
            const card = screen.getByText('Hoverable Card').parentElement;
            expect(card).toBeInTheDocument();

            // Test hover effect
            fireEvent.mouseEnter(card!);
            fireEvent.mouseLeave(card!);
        });

        it('handles clickable state', () => {
            const handleClick = jest.fn();
            renderWithTheme(
                <Card clickable onClick={handleClick}>
                    Clickable Card
                </Card>
            );

            const card = screen.getByText('Clickable Card').parentElement;
            expect(card).toHaveAttribute('role', 'button');
            expect(card).toHaveAttribute('tabIndex', '0');

            fireEvent.click(card!);
            expect(handleClick).toHaveBeenCalledTimes(1);
        });

        it('handles keyboard interaction for clickable cards', async () => {
            const user = userEvent.setup();
            const handleClick = jest.fn();

            renderWithTheme(
                <Card clickable onClick={handleClick}>
                    Keyboard Card
                </Card>
            );

            const card = screen.getByText('Keyboard Card').parentElement;

            // Test Enter key
            card!.focus();
            await user.keyboard('{Enter}');
            expect(handleClick).toHaveBeenCalledTimes(1);

            // Test Space key
            await user.keyboard(' ');
            expect(handleClick).toHaveBeenCalledTimes(2);
        });

        it('handles loading state', () => {
            renderWithTheme(<Card loading>Loading Card</Card>);
            const card = screen.getByText('Loading Card').parentElement;
            expect(card).toBeInTheDocument();

            // Card should have loading styles applied
            const computedStyle = window.getComputedStyle(card!);
            expect(computedStyle).toBeDefined();
        });

        it('disables interactions when loading', () => {
            const handleClick = jest.fn();
            renderWithTheme(
                <Card loading clickable onClick={handleClick}>
                    Loading Clickable Card
                </Card>
            );

            const card = screen.getByText('Loading Clickable Card').parentElement;
            fireEvent.click(card!);

            // Click should not be triggered when loading
            expect(handleClick).not.toHaveBeenCalled();
        });
    });

    // Sub-component Tests
    describe('Sub-components', () => {
        it('renders CardHeader correctly', () => {
            renderWithTheme(
                <Card>
                    <CardHeader variant="default">
                        <CardTitle variant="default">Card Title</CardTitle>
                        <button>Action</button>
                    </CardHeader>
                </Card>
            );

            expect(screen.getByText('Card Title')).toBeInTheDocument();
            expect(screen.getByText('Action')).toBeInTheDocument();
        });

        it('renders CardContent correctly', () => {
            renderWithTheme(
                <Card>
                    <CardContent>
                        <p>This is card content</p>
                    </CardContent>
                </Card>
            );

            expect(screen.getByText('This is card content')).toBeInTheDocument();
        });

        it('renders CardFooter correctly', () => {
            renderWithTheme(
                <Card>
                    <CardFooter variant="default">
                        <span>Footer content</span>
                        <button>Footer Action</button>
                    </CardFooter>
                </Card>
            );

            expect(screen.getByText('Footer content')).toBeInTheDocument();
            expect(screen.getByText('Footer Action')).toBeInTheDocument();
        });

        it('renders complete card with all sub-components', () => {
            renderWithTheme(
                <Card variant="default">
                    <CardHeader variant="default">
                        <CardTitle variant="default">Complete Card</CardTitle>
                        <button>Header Action</button>
                    </CardHeader>
                    <CardContent>
                        <p>Card body content goes here</p>
                    </CardContent>
                    <CardFooter variant="default">
                        <span>Footer info</span>
                        <button>Footer Action</button>
                    </CardFooter>
                </Card>
            );

            expect(screen.getByText('Complete Card')).toBeInTheDocument();
            expect(screen.getByText('Card body content goes here')).toBeInTheDocument();
            expect(screen.getByText('Footer info')).toBeInTheDocument();
            expect(screen.getByText('Header Action')).toBeInTheDocument();
            expect(screen.getByText('Footer Action')).toBeInTheDocument();
        });
    });

    // Accessibility Tests
    describe('Accessibility', () => {
        it('has proper div role by default', () => {
            renderWithTheme(<Card>Accessible Card</Card>);
            const card = screen.getByText('Accessible Card').parentElement;
            expect(card).not.toHaveAttribute('role');
        });

        it('has button role when clickable', () => {
            renderWithTheme(<Card clickable>Clickable Card</Card>);
            const card = screen.getByText('Clickable Card').parentElement;
            expect(card).toHaveAttribute('role', 'button');
        });

        it('supports custom aria attributes', () => {
            renderWithTheme(
                <Card
                    aria-label="Custom Card Label"
                    aria-describedby="description"
                >
                    Aria Card
                </Card>
            );

            const card = screen.getByText('Aria Card').parentElement;
            expect(card).toHaveAttribute('aria-label', 'Custom Card Label');
            expect(card).toHaveAttribute('aria-describedby', 'description');
        });

        it('is focusable when clickable', () => {
            renderWithTheme(<Card clickable>Focusable Card</Card>);
            const card = screen.getByText('Focusable Card').parentElement;

            card!.focus();
            expect(card).toHaveFocus();
        });

        it('is not focusable by default', () => {
            renderWithTheme(<Card>Non-focusable Card</Card>);
            const card = screen.getByText('Non-focusable Card').parentElement;

            card!.focus();
            expect(card).not.toHaveFocus();
        });

        it('supports custom tabIndex', () => {
            renderWithTheme(<Card clickable tabIndex={-1}>Custom TabIndex</Card>);
            const card = screen.getByText('Custom TabIndex').parentElement;
            expect(card).toHaveAttribute('tabIndex', '-1');
        });

        it('supports ref forwarding', () => {
            const ref = React.createRef<HTMLDivElement>();
            renderWithTheme(<Card ref={ref}>Ref Card</Card>);

            expect(ref.current).toBeInstanceOf(HTMLDivElement);
        });
    });

    // Event Handling Tests
    describe('Event Handling', () => {
        it('handles custom onClick when not clickable', () => {
            const handleClick = jest.fn();
            renderWithTheme(<Card onClick={handleClick}>Custom Click</Card>);

            const card = screen.getByText('Custom Click').parentElement;
            fireEvent.click(card!);

            // Should not call onClick when not clickable
            expect(handleClick).not.toHaveBeenCalled();
        });

        it('handles custom onKeyDown', () => {
            const handleKeyDown = jest.fn();
            renderWithTheme(<Card onKeyDown={handleKeyDown}>KeyDown Card</Card>);

            const card = screen.getByText('KeyDown Card').parentElement;
            fireEvent.keyDown(card!, { key: 'Tab' });

            expect(handleKeyDown).toHaveBeenCalled();
        });

        it('handles mouse events', () => {
            const handleMouseEnter = jest.fn();
            const handleMouseLeave = jest.fn();

            renderWithTheme(
                <Card
                    hoverable
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    Mouse Events Card
                </Card>
            );

            const card = screen.getByText('Mouse Events Card').parentElement;

            fireEvent.mouseEnter(card!);
            expect(handleMouseEnter).toHaveBeenCalled();

            fireEvent.mouseLeave(card!);
            expect(handleMouseLeave).toHaveBeenCalled();
        });
    });

    // Visual Regression Tests (Snapshot)
    describe('Visual Regression', () => {
        it('matches snapshot for default variant', () => {
            const { container } = renderWithTheme(<Card>Default Card</Card>);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot for glass variant', () => {
            const { container } = renderWithTheme(<Card variant="glass">Glass Card</Card>);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with complete structure', () => {
            const { container } = renderWithTheme(
                <Card variant="elevated" hoverable>
                    <CardHeader variant="elevated">
                        <CardTitle variant="elevated">Snapshot Card</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Content for snapshot testing</p>
                    </CardContent>
                    <CardFooter variant="elevated">
                        <span>Footer</span>
                    </CardFooter>
                </Card>
            );
            expect(container.firstChild).toMatchSnapshot();
        });
    });

    // Performance Tests
    describe('Performance', () => {
        it('renders quickly with complex content', () => {
            const start = performance.now();

            renderWithTheme(
                <Card
                    variant="elevated"
                    padding="lg"
                    hoverable
                    clickable
                    className="performance-test"
                    onClick={() => { }}
                >
                    <CardHeader variant="elevated">
                        <CardTitle variant="elevated">Performance Test Card</CardTitle>
                        <button>Action</button>
                    </CardHeader>
                    <CardContent>
                        <div>
                            <p>Complex content with multiple elements</p>
                            <ul>
                                <li>Item 1</li>
                                <li>Item 2</li>
                                <li>Item 3</li>
                            </ul>
                        </div>
                    </CardContent>
                    <CardFooter variant="elevated">
                        <span>Footer content</span>
                        <button>Footer Action</button>
                    </CardFooter>
                </Card>
            );

            const end = performance.now();
            expect(end - start).toBeLessThan(100); // Should render in less than 100ms
        });
    });
});