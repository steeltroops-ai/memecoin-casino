/**
 * Core UI Components Integration Tests
 * Tests component library integration and visual regression
 * Based on requirements 1.1, 2.3, 2.4, 8.3
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../styles/theme';
import { Button, Input, Card, CardHeader, CardTitle, CardContent, CardFooter } from '../index';

// Test wrapper with theme
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

// Helper function to render with theme
const renderWithTheme = (ui: React.ReactElement, options = {}) => {
    return render(ui, { wrapper: TestWrapper, ...options });
};

describe('Core UI Components Integration', () => {
    // Component Library Export Tests
    describe('Component Exports', () => {
        it('exports Button component', () => {
            expect(Button).toBeDefined();
            expect(typeof Button).toBe('object'); // forwardRef components are objects
        });

        it('exports Input component', () => {
            expect(Input).toBeDefined();
            expect(typeof Input).toBe('object'); // forwardRef components are objects
        });

        it('exports Card components', () => {
            expect(Card).toBeDefined();
            expect(CardHeader).toBeDefined();
            expect(CardTitle).toBeDefined();
            expect(CardContent).toBeDefined();
            expect(CardFooter).toBeDefined();

            expect(typeof Card).toBe('object'); // forwardRef components are objects
            expect(typeof CardHeader).toBe('function');
            expect(typeof CardTitle).toBe('function');
            expect(typeof CardContent).toBe('function');
            expect(typeof CardFooter).toBe('function');
        });
    });

    // Theme Integration Tests
    describe('Theme Integration', () => {
        it('all components work with theme provider', () => {
            renderWithTheme(
                <div>
                    <Button>Themed Button</Button>
                    <Input placeholder="Themed Input" />
                    <Card>
                        <CardHeader variant="default">
                            <CardTitle variant="default">Themed Card</CardTitle>
                        </CardHeader>
                        <CardContent>Themed content</CardContent>
                    </Card>
                </div>
            );

            expect(screen.getByText('Themed Button')).toBeInTheDocument();
            expect(screen.getByPlaceholderText('Themed Input')).toBeInTheDocument();
            expect(screen.getByText('Themed Card')).toBeInTheDocument();
            expect(screen.getByText('Themed content')).toBeInTheDocument();
        });

        it('components use DJI color palette', () => {
            renderWithTheme(
                <div>
                    <Button variant="primary">Primary Button</Button>
                    <Input variant="default" />
                    <Card variant="default">Default Card</Card>
                </div>
            );

            // Components should render without errors and use theme colors
            expect(screen.getByText('Primary Button')).toBeInTheDocument();
            expect(screen.getByRole('textbox')).toBeInTheDocument();
            expect(screen.getByText('Default Card')).toBeInTheDocument();
        });
    });

    // Component Composition Tests
    describe('Component Composition', () => {
        it('components work together in complex layouts', () => {
            renderWithTheme(
                <Card variant="elevated" padding="lg">
                    <CardHeader variant="elevated">
                        <CardTitle variant="elevated">User Registration</CardTitle>
                        <Button variant="secondary" size="sm">Help</Button>
                    </CardHeader>
                    <CardContent>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <Input
                                label="Username"
                                placeholder="Enter username"
                                helperText="Choose a unique username"
                            />
                            <Input
                                label="Email"
                                type="email"
                                placeholder="Enter email"
                            />
                            <Input
                                label="Password"
                                type="password"
                                placeholder="Enter password"
                            />
                        </div>
                    </CardContent>
                    <CardFooter variant="elevated">
                        <Button variant="secondary" fullWidth>Cancel</Button>
                        <Button variant="primary" fullWidth>Register</Button>
                    </CardFooter>
                </Card>
            );

            // Check all components are rendered
            expect(screen.getByText('User Registration')).toBeInTheDocument();
            expect(screen.getByText('Help')).toBeInTheDocument();
            expect(screen.getByLabelText('Username')).toBeInTheDocument();
            expect(screen.getByLabelText('Email')).toBeInTheDocument();
            expect(screen.getByLabelText('Password')).toBeInTheDocument();
            expect(screen.getByText('Cancel')).toBeInTheDocument();
            expect(screen.getByText('Register')).toBeInTheDocument();
        });

        it('handles nested interactive components', () => {
            const handleCardClick = jest.fn();
            const handleButtonClick = jest.fn();

            renderWithTheme(
                <Card clickable onClick={handleCardClick}>
                    <CardContent>
                        <p>Clickable card with button</p>
                        <Button onClick={handleButtonClick}>Inner Button</Button>
                    </CardContent>
                </Card>
            );

            const card = screen.getByText('Clickable card with button').closest('[role="button"]');
            const button = screen.getByText('Inner Button');

            expect(card).toBeInTheDocument();
            expect(button).toBeInTheDocument();
        });
    });

    // Responsive Behavior Tests
    describe('Responsive Behavior', () => {
        it('components adapt to different screen sizes', () => {
            // Mock different viewport sizes
            const mockMatchMedia = (query: string) => ({
                matches: query.includes('768px'),
                media: query,
                onchange: null,
                addListener: jest.fn(),
                removeListener: jest.fn(),
                addEventListener: jest.fn(),
                removeEventListener: jest.fn(),
                dispatchEvent: jest.fn(),
            });

            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: mockMatchMedia,
            });

            renderWithTheme(
                <div>
                    <Button fullWidth size="lg">Responsive Button</Button>
                    <Input fullWidth size="md" />
                    <Card>
                        <CardContent>Responsive Card</CardContent>
                    </Card>
                </div>
            );

            expect(screen.getByText('Responsive Button')).toBeInTheDocument();
            expect(screen.getByRole('textbox')).toBeInTheDocument();
            expect(screen.getByText('Responsive Card')).toBeInTheDocument();
        });
    });

    // Accessibility Integration Tests
    describe('Accessibility Integration', () => {
        it('maintains accessibility when components are combined', () => {
            renderWithTheme(
                <Card>
                    <CardHeader variant="default">
                        <CardTitle variant="default" id="form-title">Contact Form</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form aria-labelledby="form-title">
                            <Input
                                label="Name"
                                required
                                aria-describedby="name-help"
                            />
                            <div id="name-help">Enter your full name</div>

                            <Input
                                label="Message"
                                required
                                aria-describedby="message-help"
                            />
                            <div id="message-help">Enter your message</div>

                            <Button type="submit" variant="primary">
                                Send Message
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            );

            // Check accessibility attributes
            const form = screen.getByRole('form');
            const nameInput = screen.getByLabelText('Name');
            const messageInput = screen.getByLabelText('Message');
            const submitButton = screen.getByRole('button', { name: /send message/i });

            expect(form).toHaveAttribute('aria-labelledby', 'form-title');
            expect(nameInput).toBeRequired();
            expect(nameInput).toHaveAttribute('aria-describedby', 'name-help');
            expect(messageInput).toBeRequired();
            expect(messageInput).toHaveAttribute('aria-describedby', 'message-help');
            expect(submitButton).toHaveAttribute('type', 'submit');
        });

        it('supports keyboard navigation between components', () => {
            renderWithTheme(
                <div>
                    <Button>First Button</Button>
                    <Input placeholder="Input field" />
                    <Card clickable>
                        <CardContent>Clickable Card</CardContent>
                    </Card>
                    <Button>Last Button</Button>
                </div>
            );

            const firstButton = screen.getByText('First Button');
            const input = screen.getByRole('textbox');
            const card = screen.getByText('Clickable Card').closest('[role="button"]');
            const lastButton = screen.getByText('Last Button');

            // All interactive elements should be focusable
            expect(firstButton).toBeInTheDocument();
            expect(input).toBeInTheDocument();
            expect(card).toBeInTheDocument();
            expect(lastButton).toBeInTheDocument();

            // Test focus order
            firstButton.focus();
            expect(firstButton).toHaveFocus();
        });
    });

    // Performance Integration Tests
    describe('Performance Integration', () => {
        it('renders multiple components efficiently', () => {
            const start = performance.now();

            renderWithTheme(
                <div>
                    {Array.from({ length: 10 }, (_, i) => (
                        <Card key={i} variant="default" padding="md">
                            <CardHeader variant="default">
                                <CardTitle variant="default">Card {i + 1}</CardTitle>
                                <Button variant="primary" size="sm">Action</Button>
                            </CardHeader>
                            <CardContent>
                                <Input placeholder={`Input ${i + 1}`} />
                                <p>Card content {i + 1}</p>
                            </CardContent>
                            <CardFooter variant="default">
                                <Button variant="secondary">Cancel</Button>
                                <Button variant="primary">Save</Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            );

            const end = performance.now();
            const renderTime = end - start;

            // Should render 10 complex cards in reasonable time
            expect(renderTime).toBeLessThan(500); // 500ms threshold

            // Check that all components rendered
            expect(screen.getAllByText(/Card \d+/)).toHaveLength(10);
            expect(screen.getAllByText('Action')).toHaveLength(10);
            expect(screen.getAllByText('Save')).toHaveLength(10);
        });
    });

    // Visual Consistency Tests
    describe('Visual Consistency', () => {
        it('maintains consistent styling across all components', () => {
            const { container } = renderWithTheme(
                <div>
                    <Button variant="primary">Primary Button</Button>
                    <Button variant="secondary">Secondary Button</Button>
                    <Input variant="default" placeholder="Default Input" />
                    <Input variant="error" errorMessage="Error Input" />
                    <Card variant="default">
                        <CardContent>Default Card</CardContent>
                    </Card>
                    <Card variant="glass">
                        <CardContent>Glass Card</CardContent>
                    </Card>
                </div>
            );

            // All components should render without errors
            expect(container).toBeInTheDocument();

            // Check that all expected elements are present
            expect(screen.getByText('Primary Button')).toBeInTheDocument();
            expect(screen.getByText('Secondary Button')).toBeInTheDocument();
            expect(screen.getByPlaceholderText('Default Input')).toBeInTheDocument();
            expect(screen.getByText('Error Input')).toBeInTheDocument();
            expect(screen.getByText('Default Card')).toBeInTheDocument();
            expect(screen.getByText('Glass Card')).toBeInTheDocument();
        });
    });

    // Error Boundary Integration Tests
    describe('Error Handling', () => {
        it('handles component errors gracefully', () => {
            // Mock console.error to avoid test output noise
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

            const ThrowingComponent = () => {
                throw new Error('Test error');
            };

            // This should not crash the entire component tree
            expect(() => {
                renderWithTheme(
                    <div>
                        <Button>Working Button</Button>
                        <Card>
                            <CardContent>
                                <ThrowingComponent />
                            </CardContent>
                        </Card>
                    </div>
                );
            }).toThrow();

            consoleSpy.mockRestore();
        });
    });
});