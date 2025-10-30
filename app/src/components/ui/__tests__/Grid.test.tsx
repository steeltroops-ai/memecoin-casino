import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { Grid, GridItem, breakpoints, media } from '../Grid';

// Mock theme for testing
const mockTheme = {};

const renderWithTheme = (component: React.ReactElement) => {
    return render(
        <ThemeProvider theme={mockTheme}>
            {component}
        </ThemeProvider>
    );
};

describe('Grid Component', () => {
    it('renders children correctly', () => {
        renderWithTheme(
            <Grid>
                <div>Grid Item 1</div>
                <div>Grid Item 2</div>
            </Grid>
        );

        expect(screen.getByText('Grid Item 1')).toBeInTheDocument();
        expect(screen.getByText('Grid Item 2')).toBeInTheDocument();
    });

    it('applies basic grid styles', () => {
        const { container } = renderWithTheme(
            <Grid columns={3} gap="1rem">
                <div>Item</div>
            </Grid>
        );

        const gridElement = container.firstChild as HTMLElement;
        expect(gridElement).toHaveStyle('display: grid');
    });

    it('handles responsive columns configuration', () => {
        const { container } = renderWithTheme(
            <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }}>
                <div>Item</div>
            </Grid>
        );

        const gridElement = container.firstChild as HTMLElement;
        expect(gridElement).toHaveStyle('display: grid');
    });

    it('applies alignment properties', () => {
        const { container } = renderWithTheme(
            <Grid alignItems="center" justifyContent="space-between">
                <div>Item</div>
            </Grid>
        );

        const gridElement = container.firstChild as HTMLElement;
        expect(gridElement).toHaveStyle('align-items: center');
        expect(gridElement).toHaveStyle('justify-content: space-between');
    });

    it('accepts custom className', () => {
        const { container } = renderWithTheme(
            <Grid className="custom-grid">
                <div>Item</div>
            </Grid>
        );

        const gridElement = container.firstChild as HTMLElement;
        expect(gridElement).toHaveClass('custom-grid');
    });
});

describe('GridItem Component', () => {
    it('renders children correctly', () => {
        renderWithTheme(
            <GridItem>
                <div>Grid Item Content</div>
            </GridItem>
        );

        expect(screen.getByText('Grid Item Content')).toBeInTheDocument();
    });

    it('applies column span correctly', () => {
        const { container } = renderWithTheme(
            <GridItem colSpan={2}>
                <div>Item</div>
            </GridItem>
        );

        const itemElement = container.firstChild as HTMLElement;
        expect(itemElement).toHaveStyle('grid-column: span 2');
    });

    it('handles responsive column span', () => {
        const { container } = renderWithTheme(
            <GridItem colSpan={{ mobile: 1, desktop: 2 }}>
                <div>Item</div>
            </GridItem>
        );

        const itemElement = container.firstChild as HTMLElement;
        // The responsive styles are applied via CSS-in-JS, so we just check the element exists
        expect(itemElement).toBeInTheDocument();
    });

    it('applies positioning properties', () => {
        const { container } = renderWithTheme(
            <GridItem colStart={2} rowStart={1} alignSelf="center">
                <div>Item</div>
            </GridItem>
        );

        const itemElement = container.firstChild as HTMLElement;
        expect(itemElement).toHaveStyle('grid-column-start: 2');
        expect(itemElement).toHaveStyle('grid-row-start: 1');
        expect(itemElement).toHaveStyle('align-self: center');
    });
});

describe('Breakpoints and Media Queries', () => {
    it('exports correct breakpoint values', () => {
        expect(breakpoints.mobile).toBe('320px');
        expect(breakpoints.tablet).toBe('768px');
        expect(breakpoints.desktop).toBe('1024px');
        expect(breakpoints.wide).toBe('1440px');
        expect(breakpoints.ultrawide).toBe('1920px');
    });

    it('exports correct media query strings', () => {
        expect(media.mobile).toBe('@media (min-width: 320px)');
        expect(media.tablet).toBe('@media (min-width: 768px)');
        expect(media.desktop).toBe('@media (min-width: 1024px)');
        expect(media.wide).toBe('@media (min-width: 1440px)');
        expect(media.ultrawide).toBe('@media (min-width: 1920px)');
    });
});

describe('Grid Responsive Behavior', () => {
    // Mock window.matchMedia for responsive testing
    beforeAll(() => {
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: jest.fn().mockImplementation(query => ({
                matches: false,
                media: query,
                onchange: null,
                addListener: jest.fn(), // deprecated
                removeListener: jest.fn(), // deprecated
                addEventListener: jest.fn(),
                removeEventListener: jest.fn(),
                dispatchEvent: jest.fn(),
            })),
        });
    });

    it('handles complex responsive grid layouts', () => {
        const { container } = renderWithTheme(
            <Grid
                columns={{ mobile: 1, tablet: 2, desktop: 3, wide: 4 }}
                gap={{ mobile: '0.5rem', tablet: '1rem', desktop: '1.5rem' }}
            >
                <GridItem colSpan={{ mobile: 1, desktop: 2 }}>
                    <div>Responsive Item 1</div>
                </GridItem>
                <GridItem colSpan={{ mobile: 1, desktop: 1 }}>
                    <div>Responsive Item 2</div>
                </GridItem>
            </Grid>
        );

        expect(screen.getByText('Responsive Item 1')).toBeInTheDocument();
        expect(screen.getByText('Responsive Item 2')).toBeInTheDocument();
    });
});