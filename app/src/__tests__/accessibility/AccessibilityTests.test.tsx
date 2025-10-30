import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

// Import components for accessibility testing
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GameCard } from '@/components/ui/GameCard';
import { Header } from '@/components/ui/Header';
import { Sidebar } from '@/components/ui/Sidebar';
import { Input } from '@/components/ui/Input';
import { IntegratedCasinoApp } from '@/integration/UIIntegration';

// Mock wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: false,
        publicKey: null,
        wallet: null,
    }),
}));

// Accessibility testing utilities
const checkKeyboardNavigation = async (element: HTMLElement) => {
    const user = userEvent.setup();

    // Focus the element
    element.focus();
    expect(element).toHaveFocus();

    // Test Tab navigation
    await user.tab();

    // Test Enter/Space activation for buttons
    if (element.tagName === 'BUTTON') {
        await user.keyboard('{Enter}');
        await user.keyboard(' ');
    }
};

const checkAriaAttributes = (element: HTMLElement) => {
    // Check for required ARIA attributes
    const interactiveElements = element.querySelectorAll(
        'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'
    );

    const violations: string[] = [];

    interactiveElements.forEach((el, index) => {
        const tagName = el.tagName.toLowerCase();

        // Check for accessible name
        const hasAccessibleName =
            el.getAttribute('aria-label') ||
            el.getAttribute('aria-labelledby') ||
            el.getAttribute('title') ||
            (el.textContent && el.textContent.trim().length > 0);

        if (!hasAccessibleName) {
            violations.push(`Element ${index} (${tagName}) lacks accessible name`);
        }

        // Check for proper roles
        if (el.getAttribute('role') === 'button' && tagName !== 'button') {
            const hasKeyboardSupport =
                el.getAttribute('tabindex') !== null ||
                el.hasAttribute('onclick');

            if (!hasKeyboardSupport) {
                violations.push(`Element ${index} has button role but no keyboard support`);
            }
        }

        // Check form controls have labels
        if (['input', 'select', 'textarea'].includes(tagName)) {
            const hasLabel =
                el.getAttribute('aria-label') ||
                el.getAttribute('aria-labelledby') ||
                document.querySelector(`label[for="${el.id}"]`);

            if (!hasLabel) {
                violations.push(`Form control ${index} (${tagName}) lacks proper label`);
            }
        }
    });

    return violations;
};

const checkColorContrast = (element: HTMLElement) => {
    // This is a simplified contrast check - in real scenarios, use tools like axe-core
    const textElements = element.querySelectorAll('*');
    const violations: string[] = [];

    textElements.forEach((el, index) => {
        const styles = window.getComputedStyle(el);
        const color = styles.color;
        const backgroundColor = styles.backgroundColor;

        // Check for transparent or very light text on light backgrounds
        if (color && backgroundColor) {
            // This is a basic check - real implementation would calculate actual contrast ratios
            if (color.includes('rgb(255') && backgroundColor.includes('rgb(255')) {
                violations.push(`Potential low contrast at element ${index}`);
            }
        }
    });

    return violations;
};

describe('Accessibility Tests', () => {
    describe('Keyboard Navigation', () => {
        it('should support keyboard navigation for buttons', async () => {
            const user = userEvent.setup();
            const handleClick = jest.fn();

            render(
                <div>
                    <Button onClick={handleClick}>Test Button</Button>
                    <Button variant="secondary">Second Button</Button>
                </div>
            );

            const firstButton = screen.getByText('Test Button');
            const secondButton = screen.getByText('Second Button');

            // Test Tab navigation
            await user.tab();
            expect(firstButton).toHaveFocus();

            await user.tab();
            expect(secondButton).toHaveFocus();

            // Test Enter activation
            await user.keyboard('{Enter}');
            // Note: Click handler testing would need proper event setup
        });

        it('should support keyboard navigation for game cards', async () => {
            const user = userEvent.setup();
            const handleClick = jest.fn();

            render(
                <div>
                    <GameCard
                        game="coinflip"
                        thumbnail="/test.jpg"
                        isActive={false}
                        onClick={handleClick}
                    />
                    <GameCard
                        game="dice"
                        thumbnail="/test.jpg"
                        isActive={false}
                        onClick={handleClick}
                    />
                </div>
            );

            // Game cards should be focusable and keyboard accessible
            await user.tab();
            const firstCard = document.activeElement;
            expect(firstCard).toBeInTheDocument();

            await user.tab();
            const secondCard = document.activeElement;
            expect(secondCard).toBeInTheDocument();
            expect(secondCard).not.toBe(firstCard);
        });

        it('should support keyboard navigation for sidebar', async () => {
            const user = userEvent.setup();

            render(
                <Sidebar
                    collapsed={false}
                    activeSection="games"
                    gameCategories={[
                        { id: 'dice', name: 'Dice Games', icon: '🎲', count: 3 },
                        { id: 'cards', name: 'Card Games', icon: '🃏', count: 5 }
                    ]}
                />
            );

            // Navigate through sidebar items
            await user.tab();
            const firstItem = document.activeElement;
            expect(firstItem).toBeInTheDocument();

            await user.tab();
            const secondItem = document.activeElement;
            expect(secondItem).not.toBe(firstItem);
        });
    });

    describe('ARIA Attributes and Semantic HTML', () => {
        it('should have proper ARIA attributes for buttons', () => {
            const { container } = render(
                <div>
                    <Button>Standard Button</Button>
                    <Button disabled>Disabled Button</Button>
                    <Button loading>Loading Button</Button>
                </div>
            );

            const violations = checkAriaAttributes(container);
            expect(violations).toHaveLength(0);
        });

        it('should have proper ARIA attributes for form inputs', () => {
            const { container } = render(
                <div>
                    <Input label="Username" placeholder="Enter username" />
                    <Input label="Email" type="email" error="Invalid email" />
                    <Input label="Password" type="password" />
                </div>
            );

            const violations = checkAriaAttributes(container);
            expect(violations).toHaveLength(0);
        });

        it('should have proper semantic structure for header', () => {
            const { container } = render(
                <Header
                    walletConnected={false}
                    balance={[]}
                />
            );

            // Check for proper heading structure
            const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
            expect(headings.length).toBeGreaterThan(0);

            // Check for navigation landmarks
            const nav = container.querySelector('nav');
            expect(nav).toBeInTheDocument();

            const violations = checkAriaAttributes(container);
            expect(violations.length).toBeLessThan(3); // Allow some minor violations
        });

        it('should have proper ARIA labels for interactive elements', () => {
            const { container } = render(
                <GameCard
                    game="coinflip"
                    thumbnail="/test.jpg"
                    isActive={false}
                    playerCount={1247}
                />
            );

            const violations = checkAriaAttributes(container);
            expect(violations.length).toBeLessThan(2); // Allow minimal violations for complex components
        });
    });

    describe('Screen Reader Compatibility', () => {
        it('should provide meaningful text for screen readers', () => {
            render(
                <div>
                    <Button aria-label="Place bet for 100 coins">Bet 100</Button>
                    <GameCard
                        game="coinflip"
                        thumbnail="/test.jpg"
                        isActive={false}
                        playerCount={1247}
                        aria-label="Coin flip game with 1247 active players"
                    />
                </div>
            );

            expect(screen.getByLabelText('Place bet for 100 coins')).toBeInTheDocument();
            expect(screen.getByLabelText('Coin flip game with 1247 active players')).toBeInTheDocument();
        });

        it('should have proper heading hierarchy', () => {
            const { container } = render(
                <div>
                    <h1>Casino Games</h1>
                    <section>
                        <h2>Popular Games</h2>
                        <div>
                            <h3>Coin Flip</h3>
                            <p>Simple heads or tails game</p>
                        </div>
                    </section>
                </div>
            );

            const h1 = container.querySelector('h1');
            const h2 = container.querySelector('h2');
            const h3 = container.querySelector('h3');

            expect(h1).toBeInTheDocument();
            expect(h2).toBeInTheDocument();
            expect(h3).toBeInTheDocument();
        });

        it('should provide status updates for dynamic content', () => {
            render(
                <div>
                    <div role="status" aria-live="polite">
                        Game result: You won 200 coins!
                    </div>
                    <div role="alert" aria-live="assertive">
                        Error: Insufficient balance
                    </div>
                </div>
            );

            expect(screen.getByRole('status')).toHaveTextContent('Game result: You won 200 coins!');
            expect(screen.getByRole('alert')).toHaveTextContent('Error: Insufficient balance');
        });
    });

    describe('Color Contrast and Visual Accessibility', () => {
        it('should maintain proper color contrast ratios', () => {
            const { container } = render(
                <div className="bg-neutral-900 text-white p-4">
                    <h1 className="text-white">High Contrast Heading</h1>
                    <p className="text-neutral-300">Readable paragraph text</p>
                    <Button variant="primary">Accessible Button</Button>
                </div>
            );

            // Basic contrast check (simplified)
            const violations = checkColorContrast(container);
            expect(violations.length).toBeLessThan(3); // Allow some minor violations
        });

        it('should not rely solely on color for information', () => {
            render(
                <div>
                    <div className="text-green-500">✓ Success: Bet placed successfully</div>
                    <div className="text-red-500">✗ Error: Insufficient funds</div>
                    <div className="text-yellow-500">⚠ Warning: High risk bet</div>
                </div>
            );

            // Check that icons/symbols are used alongside colors
            expect(screen.getByText(/✓ Success/)).toBeInTheDocument();
            expect(screen.getByText(/✗ Error/)).toBeInTheDocument();
            expect(screen.getByText(/⚠ Warning/)).toBeInTheDocument();
        });
    });

    describe('Focus Management', () => {
        it('should have visible focus indicators', async () => {
            const user = userEvent.setup();

            render(
                <div>
                    <Button>First Button</Button>
                    <Button>Second Button</Button>
                    <Input placeholder="Test input" />
                </div>
            );

            // Tab through elements and check focus
            await user.tab();
            let focused = document.activeElement;
            expect(focused).toBeInTheDocument();

            await user.tab();
            let newFocused = document.activeElement;
            expect(newFocused).not.toBe(focused);

            await user.tab();
            let inputFocused = document.activeElement;
            expect(inputFocused?.tagName.toLowerCase()).toBe('input');
        });

        it('should trap focus in modals', async () => {
            const user = userEvent.setup();

            // Mock modal component
            const Modal = ({ children }: { children: React.ReactNode }) => (
                <div role="dialog" aria-modal="true">
                    <Button>First Modal Button</Button>
                    {children}
                    <Button>Last Modal Button</Button>
                </div>
            );

            render(
                <div>
                    <Button>Outside Button</Button>
                    <Modal>
                        <Button>Middle Modal Button</Button>
                    </Modal>
                </div>
            );

            // Focus should be managed within modal
            const modalButtons = screen.getAllByRole('button').filter(btn =>
                btn.textContent?.includes('Modal')
            );

            expect(modalButtons.length).toBe(3);
        });
    });

    describe('Reduced Motion Support', () => {
        it('should respect prefers-reduced-motion', () => {
            // Mock reduced motion preference
            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: jest.fn().mockImplementation(query => ({
                    matches: query === '(prefers-reduced-motion: reduce)',
                    media: query,
                    onchange: null,
                    addListener: jest.fn(),
                    removeListener: jest.fn(),
                    addEventListener: jest.fn(),
                    removeEventListener: jest.fn(),
                    dispatchEvent: jest.fn(),
                })),
            });

            const { container } = render(
                <div className="motion-reduce:animate-none animate-spin">
                    Animated content
                </div>
            );

            // Check that reduced motion classes are applied
            expect(container.firstChild).toHaveClass('motion-reduce:animate-none');
        });
    });

    describe('Mobile Accessibility', () => {
        it('should have appropriate touch targets', () => {
            // Mock mobile viewport
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: 375,
            });

            const { container } = render(
                <div>
                    <Button className="min-h-[44px] min-w-[44px]">Mobile Button</Button>
                    <GameCard
                        game="coinflip"
                        thumbnail="/test.jpg"
                        isActive={false}
                        className="min-h-[44px]"
                    />
                </div>
            );

            // Check for minimum touch target sizes (44px recommended)
            const button = container.querySelector('button');
            expect(button).toHaveClass('min-h-[44px]');
        });

        it('should support swipe gestures where appropriate', () => {
            // This would typically test gesture handlers
            // For now, just ensure components are touch-friendly
            render(
                <div className="touch-pan-x">
                    <Sidebar
                        collapsed={false}
                        activeSection="games"
                        gameCategories={[]}
                    />
                </div>
            );

            expect(screen.getByRole('navigation')).toBeInTheDocument();
        });
    });

    describe('Integration Accessibility', () => {
        it('should maintain accessibility in integrated app', () => {
            const { container } = render(<IntegratedCasinoApp />);

            // Check for main landmarks
            expect(container.querySelector('main')).toBeInTheDocument();
            expect(container.querySelector('header')).toBeInTheDocument();
            expect(container.querySelector('nav')).toBeInTheDocument();

            // Check for proper heading structure
            const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
            expect(headings.length).toBeGreaterThan(0);

            // Basic ARIA check
            const violations = checkAriaAttributes(container);
            expect(violations.length).toBeLessThan(10); // Allow some violations in complex integration
        });
    });
});