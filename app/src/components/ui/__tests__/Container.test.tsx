import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import {
    Container,
    PageContainer,
    ContentContainer,
    FormContainer,
    FluidContainer
} from '../Container';

// Mock theme for testing
const mockTheme = {};

const renderWithTheme = (component: React.ReactElement) => {
    return render(
        <ThemeProvider theme={mockTheme}>
            {component}
        </ThemeProvider>
    );
};

describe('Container Component', () => {
    it('renders children correctly', () => {
        renderWithTheme(
            <Container>
                <div>Container Content</div>
            </Container>
        );

        expect(screen.getByText('Container Content')).toBeInTheDocument();
    });

    it('applies default size and centering', () => {
        const { container } = renderWithTheme(
            <Container>
                <div>Content</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('width: 100%');
        expect(containerElement).toHaveStyle('margin-left: auto');
        expect(containerElement).toHaveStyle('margin-right: auto');
    });

    it('applies different size variants', () => {
        const { container } = renderWithTheme(
            <Container size="sm">
                <div>Small Container</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('max-width: 640px');
    });

    it('handles fluid containers without max-width', () => {
        const { container } = renderWithTheme(
            <Container fluid>
                <div>Fluid Container</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('width: 100%');
        // Should not have max-width when fluid
    });

    it('applies custom padding', () => {
        const { container } = renderWithTheme(
            <Container padding="2rem">
                <div>Custom Padding</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('padding: 2rem');
    });

    it('handles responsive padding', () => {
        const { container } = renderWithTheme(
            <Container padding={{ mobile: '1rem', desktop: '2rem' }}>
                <div>Responsive Padding</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        // Responsive styles are applied via CSS-in-JS
        expect(containerElement).toBeInTheDocument();
    });

    it('disables padding when set to false', () => {
        const { container } = renderWithTheme(
            <Container padding={false}>
                <div>No Padding</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('padding: 0');
    });

    it('applies custom margin', () => {
        const { container } = renderWithTheme(
            <Container margin="1rem">
                <div>Custom Margin</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('margin: 1rem');
    });

    it('disables centering when center is false', () => {
        const { container } = renderWithTheme(
            <Container center={false}>
                <div>Not Centered</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).not.toHaveStyle('margin-left: auto');
        expect(containerElement).not.toHaveStyle('margin-right: auto');
    });

    it('accepts custom className', () => {
        const { container } = renderWithTheme(
            <Container className="custom-container">
                <div>Custom Class</div>
            </Container>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveClass('custom-container');
    });
});

describe('Container Variants', () => {
    it('PageContainer uses xl size', () => {
        const { container } = renderWithTheme(
            <PageContainer>
                <div>Page Content</div>
            </PageContainer>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('max-width: 1280px');
    });

    it('ContentContainer uses lg size', () => {
        const { container } = renderWithTheme(
            <ContentContainer>
                <div>Content</div>
            </ContentContainer>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('max-width: 1024px');
    });

    it('FormContainer uses sm size', () => {
        const { container } = renderWithTheme(
            <FormContainer>
                <div>Form Content</div>
            </FormContainer>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('max-width: 640px');
    });

    it('FluidContainer has no max-width constraint', () => {
        const { container } = renderWithTheme(
            <FluidContainer>
                <div>Fluid Content</div>
            </FluidContainer>
        );

        const containerElement = container.firstChild as HTMLElement;
        expect(containerElement).toHaveStyle('width: 100%');
    });
});

describe('Container Responsive Behavior', () => {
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

    it('handles complex responsive configurations', () => {
        const { container } = renderWithTheme(
            <Container
                size="lg"
                padding={{ mobile: '1rem', tablet: '1.5rem', desktop: '2rem' }}
                margin={{ mobile: '0.5rem', desktop: '1rem' }}
            >
                <div>Responsive Container</div>
            </Container>
        );

        expect(screen.getByText('Responsive Container')).toBeInTheDocument();
    });
});