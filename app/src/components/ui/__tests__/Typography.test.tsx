import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import {
    Typography,
    Heading,
    Display,
    Body,
    Caption,
    Overline
} from '../Typography';

// Mock theme for testing
const mockTheme = {};

const renderWithTheme = (component: React.ReactElement) => {
    return render(
        <ThemeProvider theme={mockTheme}>
            {component}
        </ThemeProvider>
    );
};

describe('Typography Component', () => {
    it('renders children correctly', () => {
        renderWithTheme(
            <Typography>
                Typography Content
            </Typography>
        );

        expect(screen.getByText('Typography Content')).toBeInTheDocument();
    });

    it('applies default variant (body1)', () => {
        const { container } = renderWithTheme(
            <Typography>
                Default Typography
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement.tagName.toLowerCase()).toBe('p');
    });

    it('applies different variants correctly', () => {
        const { container } = renderWithTheme(
            <Typography variant="h1">
                Heading 1
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement.tagName.toLowerCase()).toBe('h1');
    });

    it('applies font weight correctly', () => {
        const { container } = renderWithTheme(
            <Typography weight="bold">
                Bold Text
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toHaveStyle('font-weight: 700');
    });

    it('applies text alignment', () => {
        const { container } = renderWithTheme(
            <Typography align="center">
                Centered Text
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toHaveStyle('text-align: center');
    });

    it('applies color from predefined palette', () => {
        const { container } = renderWithTheme(
            <Typography color="accent">
                Accent Color Text
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toHaveStyle('color: var(--color-blue-primary, #0066cc)');
    });

    it('applies custom color', () => {
        const { container } = renderWithTheme(
            <Typography color="#ff0000">
                Custom Color Text
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toHaveStyle('color: #ff0000');
    });

    it('handles noWrap property', () => {
        const { container } = renderWithTheme(
            <Typography noWrap>
                This is a very long text that should not wrap
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toHaveStyle('white-space: nowrap');
        expect(typographyElement).toHaveStyle('overflow: hidden');
        expect(typographyElement).toHaveStyle('text-overflow: ellipsis');
    });

    it('applies gutterBottom spacing', () => {
        const { container } = renderWithTheme(
            <Typography gutterBottom>
                Text with bottom margin
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toHaveStyle('margin-bottom: 0.5em');
    });

    it('uses custom component when specified', () => {
        const { container } = renderWithTheme(
            <Typography component="span" variant="h1">
                Span with H1 styling
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement.tagName.toLowerCase()).toBe('span');
    });

    it('accepts custom className', () => {
        const { container } = renderWithTheme(
            <Typography className="custom-typography">
                Custom Class Text
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toHaveClass('custom-typography');
    });
});

describe('Typography Variants', () => {
    it('renders display variants correctly', () => {
        const { container: container1 } = renderWithTheme(
            <Typography variant="display1">Display 1</Typography>
        );
        const { container: container2 } = renderWithTheme(
            <Typography variant="display2">Display 2</Typography>
        );

        expect(container1.firstChild?.tagName.toLowerCase()).toBe('h1');
        expect(container2.firstChild?.tagName.toLowerCase()).toBe('h1');
    });

    it('renders heading variants correctly', () => {
        const variants = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

        variants.forEach(variant => {
            const { container } = renderWithTheme(
                <Typography variant={variant}>Heading {variant}</Typography>
            );

            expect(container.firstChild?.tagName.toLowerCase()).toBe(variant);
        });
    });

    it('renders body variants correctly', () => {
        const { container: container1 } = renderWithTheme(
            <Typography variant="body1">Body 1</Typography>
        );
        const { container: container2 } = renderWithTheme(
            <Typography variant="body2">Body 2</Typography>
        );

        expect(container1.firstChild?.tagName.toLowerCase()).toBe('p');
        expect(container2.firstChild?.tagName.toLowerCase()).toBe('p');
    });

    it('renders caption and overline as span', () => {
        const { container: container1 } = renderWithTheme(
            <Typography variant="caption">Caption</Typography>
        );
        const { container: container2 } = renderWithTheme(
            <Typography variant="overline">Overline</Typography>
        );

        expect(container1.firstChild?.tagName.toLowerCase()).toBe('span');
        expect(container2.firstChild?.tagName.toLowerCase()).toBe('span');
    });
});

describe('Typography Convenience Components', () => {
    it('Heading component works correctly', () => {
        const { container } = renderWithTheme(
            <Heading level={2}>Heading Level 2</Heading>
        );

        const headingElement = container.firstChild as HTMLElement;
        expect(headingElement.tagName.toLowerCase()).toBe('h2');
        expect(screen.getByText('Heading Level 2')).toBeInTheDocument();
    });

    it('Display component works correctly', () => {
        const { container } = renderWithTheme(
            <Display level={1}>Display Level 1</Display>
        );

        const displayElement = container.firstChild as HTMLElement;
        expect(displayElement.tagName.toLowerCase()).toBe('h1');
        expect(screen.getByText('Display Level 1')).toBeInTheDocument();
    });

    it('Body component works correctly', () => {
        const { container } = renderWithTheme(
            <Body size={2}>Body Size 2</Body>
        );

        const bodyElement = container.firstChild as HTMLElement;
        expect(bodyElement.tagName.toLowerCase()).toBe('p');
        expect(screen.getByText('Body Size 2')).toBeInTheDocument();
    });

    it('Caption component works correctly', () => {
        const { container } = renderWithTheme(
            <Caption>Caption Text</Caption>
        );

        const captionElement = container.firstChild as HTMLElement;
        expect(captionElement.tagName.toLowerCase()).toBe('span');
        expect(screen.getByText('Caption Text')).toBeInTheDocument();
    });

    it('Overline component works correctly', () => {
        const { container } = renderWithTheme(
            <Overline>Overline Text</Overline>
        );

        const overlineElement = container.firstChild as HTMLElement;
        expect(overlineElement.tagName.toLowerCase()).toBe('span');
        expect(screen.getByText('Overline Text')).toBeInTheDocument();
    });
});

describe('Typography Responsive Behavior', () => {
    beforeAll(() => {
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: jest.fn().mockImplementation(query => ({
                matches: false,
                media: query,
                onchange: null,
                addListener: jest.fn(),
                removeListener: jest.fn(),
                addEventListener: jest.fn(),
                removeEventListener: jest.fn(),
                dispatchEvent: jest.fn(),
            })),
        });
    });

    it('handles fluid typography scaling', () => {
        const { container } = renderWithTheme(
            <Typography variant="h1" fluid>
                Fluid Heading
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toBeInTheDocument();
        // Fluid scaling uses clamp() which is applied via CSS-in-JS
    });

    it('handles non-fluid responsive typography', () => {
        const { container } = renderWithTheme(
            <Typography variant="h1" fluid={false}>
                Responsive Heading
            </Typography>
        );

        const typographyElement = container.firstChild as HTMLElement;
        expect(typographyElement).toBeInTheDocument();
        // Responsive scaling uses media queries which are applied via CSS-in-JS
    });
});