import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { Flex, FlexItem, Row, Column } from '../Flex';

// Mock theme for testing
const mockTheme = {};

const renderWithTheme = (component: React.ReactElement) => {
    return render(
        <ThemeProvider theme={mockTheme}>
            {component}
        </ThemeProvider>
    );
};

describe('Flex Component', () => {
    it('renders children correctly', () => {
        renderWithTheme(
            <Flex>
                <div>Flex Item 1</div>
                <div>Flex Item 2</div>
            </Flex>
        );

        expect(screen.getByText('Flex Item 1')).toBeInTheDocument();
        expect(screen.getByText('Flex Item 2')).toBeInTheDocument();
    });

    it('applies basic flex styles', () => {
        const { container } = renderWithTheme(
            <Flex direction="row" gap="1rem">
                <div>Item</div>
            </Flex>
        );

        const flexElement = container.firstChild as HTMLElement;
        expect(flexElement).toHaveStyle('display: flex');
        expect(flexElement).toHaveStyle('flex-direction: row');
    });

    it('handles responsive direction configuration', () => {
        const { container } = renderWithTheme(
            <Flex direction={{ mobile: 'column', desktop: 'row' }}>
                <div>Item</div>
            </Flex>
        );

        const flexElement = container.firstChild as HTMLElement;
        expect(flexElement).toHaveStyle('display: flex');
    });

    it('applies alignment and justification properties', () => {
        const { container } = renderWithTheme(
            <Flex alignItems="center" justifyContent="space-between">
                <div>Item</div>
            </Flex>
        );

        const flexElement = container.firstChild as HTMLElement;
        expect(flexElement).toHaveStyle('align-items: center');
        expect(flexElement).toHaveStyle('justify-content: space-between');
    });

    it('handles wrap property', () => {
        const { container } = renderWithTheme(
            <Flex wrap="wrap">
                <div>Item</div>
            </Flex>
        );

        const flexElement = container.firstChild as HTMLElement;
        expect(flexElement).toHaveStyle('flex-wrap: wrap');
    });

    it('accepts custom className', () => {
        const { container } = renderWithTheme(
            <Flex className="custom-flex">
                <div>Item</div>
            </Flex>
        );

        const flexElement = container.firstChild as HTMLElement;
        expect(flexElement).toHaveClass('custom-flex');
    });
});

describe('FlexItem Component', () => {
    it('renders children correctly', () => {
        renderWithTheme(
            <FlexItem>
                <div>Flex Item Content</div>
            </FlexItem>
        );

        expect(screen.getByText('Flex Item Content')).toBeInTheDocument();
    });

    it('applies flex properties correctly', () => {
        const { container } = renderWithTheme(
            <FlexItem flex="1" grow={2} shrink={0} basis="50%">
                <div>Item</div>
            </FlexItem>
        );

        const itemElement = container.firstChild as HTMLElement;
        expect(itemElement).toHaveStyle('flex: 1');
        expect(itemElement).toHaveStyle('flex-grow: 2');
        expect(itemElement).toHaveStyle('flex-shrink: 0');
        expect(itemElement).toHaveStyle('flex-basis: 50%');
    });

    it('applies alignment and order properties', () => {
        const { container } = renderWithTheme(
            <FlexItem alignSelf="center" order={2}>
                <div>Item</div>
            </FlexItem>
        );

        const itemElement = container.firstChild as HTMLElement;
        expect(itemElement).toHaveStyle('align-self: center');
        expect(itemElement).toHaveStyle('order: 2');
    });
});

describe('Row Component', () => {
    it('renders as flex row by default', () => {
        const { container } = renderWithTheme(
            <Row>
                <div>Item 1</div>
                <div>Item 2</div>
            </Row>
        );

        const rowElement = container.firstChild as HTMLElement;
        expect(rowElement).toHaveStyle('display: flex');
        expect(rowElement).toHaveStyle('flex-direction: row');
    });

    it('accepts flex props except direction', () => {
        const { container } = renderWithTheme(
            <Row gap="1rem" alignItems="center">
                <div>Item</div>
            </Row>
        );

        const rowElement = container.firstChild as HTMLElement;
        expect(rowElement).toHaveStyle('align-items: center');
    });
});

describe('Column Component', () => {
    it('renders as flex column by default', () => {
        const { container } = renderWithTheme(
            <Column>
                <div>Item 1</div>
                <div>Item 2</div>
            </Column>
        );

        const columnElement = container.firstChild as HTMLElement;
        expect(columnElement).toHaveStyle('display: flex');
        expect(columnElement).toHaveStyle('flex-direction: column');
    });

    it('accepts flex props except direction', () => {
        const { container } = renderWithTheme(
            <Column gap="1rem" alignItems="stretch">
                <div>Item</div>
            </Column>
        );

        const columnElement = container.firstChild as HTMLElement;
        expect(columnElement).toHaveStyle('align-items: stretch');
    });
});

describe('Flex Responsive Behavior', () => {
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

    it('handles responsive direction changes', () => {
        const { container } = renderWithTheme(
            <Flex
                direction={{ mobile: 'column', tablet: 'row' }}
                gap={{ mobile: '0.5rem', desktop: '1rem' }}
            >
                <FlexItem flex={{ mobile: 'none', desktop: '1' }}>
                    <div>Responsive Item 1</div>
                </FlexItem>
                <FlexItem>
                    <div>Responsive Item 2</div>
                </FlexItem>
            </Flex>
        );

        expect(screen.getByText('Responsive Item 1')).toBeInTheDocument();
        expect(screen.getByText('Responsive Item 2')).toBeInTheDocument();
    });
});