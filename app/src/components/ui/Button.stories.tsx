/**
 * Button Component Stories
 * Storybook documentation and interactive examples
 */

import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { Button } from './Button';
import { ButtonProps } from './Button.types';

// Icons for examples
const ChevronRightIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
    </svg>
);

const PlusIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
    </svg>
);

const meta: Meta<typeof Button> = {
    title: 'UI/Button',
    component: Button,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component: `
# Button Component

A comprehensive button component following DJI-inspired design with Stake.com interactions.

## Features
- Multiple variants (primary, secondary, success, warning, danger, ghost, link)
- Four sizes (sm, md, lg, xl)
- Loading states with spinner
- Icon support (left/right)
- Full accessibility support
- Responsive design
- Theme integration

## Design System
Based on the DJI color palette with blue primary colors, clean whites, and accent colors for different states.
        `,
            },
        },
    },
    argTypes: {
        variant: {
            control: 'select',
            options: ['primary', 'secondary', 'success', 'warning', 'danger', 'ghost', 'link'],
            description: 'Visual style variant',
        },
        size: {
            control: 'select',
            options: ['sm', 'md', 'lg', 'xl'],
            description: 'Button size',
        },
        state: {
            control: 'select',
            options: ['idle', 'loading', 'success', 'error'],
            description: 'Current button state',
        },
        loading: {
            control: 'boolean',
            description: 'Show loading spinner',
        },
        disabled: {
            control: 'boolean',
            description: 'Disable the button',
        },
        fullWidth: {
            control: 'boolean',
            description: 'Make button full width',
        },
        onClick: {
            action: 'clicked',
            description: 'Click handler',
        },
    },
    args: {
        onClick: action('button-click'),
    },
};

export default meta;
type Story = StoryObj<typeof Button>;

// Default story
export const Default: Story = {
    args: {
        children: 'Button',
    },
};

// Variant examples
export const Variants: Story = {
    render: () => (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="success">Success</Button>
            <Button variant="warning">Warning</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
        </div>
    ),
    parameters: {
        docs: {
            description: {
                story: 'All available button variants following the DJI color palette.',
            },
        },
    },
};

// Size examples
export const Sizes: Story = {
    render: () => (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button size="xl">Extra Large</Button>
        </div>
    ),
    parameters: {
        docs: {
            description: {
                story: 'Different button sizes for various use cases.',
            },
        },
    },
};

// Loading states
export const LoadingStates: Story = {
    render: () => (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Button loading>Loading</Button>
            <Button loading loadingText="Processing...">Processing</Button>
            <Button state="loading">State Loading</Button>
            <Button variant="success" loading>Success Loading</Button>
        </div>
    ),
    parameters: {
        docs: {
            description: {
                story: 'Loading states with spinners and custom text.',
            },
        },
    },
};

// With icons
export const WithIcons: Story = {
    render: () => (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Button leftIcon={<PlusIcon />}>Add Item</Button>
            <Button rightIcon={<ChevronRightIcon />}>Continue</Button>
            <Button
                leftIcon={<PlusIcon />}
                rightIcon={<ChevronRightIcon />}
            >
                Both Icons
            </Button>
            <Button variant="ghost" leftIcon={<PlusIcon />}>Ghost with Icon</Button>
        </div>
    ),
    parameters: {
        docs: {
            description: {
                story: 'Buttons with left and right icons for enhanced UX.',
            },
        },
    },
};

// States
export const States: Story = {
    render: () => (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Button state="idle">Idle</Button>
            <Button state="loading">Loading</Button>
            <Button state="success">Success</Button>
            <Button state="error">Error</Button>
            <Button disabled>Disabled</Button>
        </div>
    ),
    parameters: {
        docs: {
            description: {
                story: 'Different button states for user feedback.',
            },
        },
    },
};

// Full width
export const FullWidth: Story = {
    render: () => (
        <div style={{ width: '300px' }}>
            <Button fullWidth>Full Width Button</Button>
        </div>
    ),
    parameters: {
        docs: {
            description: {
                story: 'Button that takes the full width of its container.',
            },
        },
    },
};

// Interactive example
export const Interactive: Story = {
    args: {
        variant: 'primary',
        size: 'md',
        children: 'Click me!',
    },
    parameters: {
        docs: {
            description: {
                story: 'Interactive button for testing different props.',
            },
        },
    },
};

// Gaming context examples
export const GamingContext: Story = {
    render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '300px' }}>
            <Button variant="primary" size="lg" fullWidth>
                Place Bet
            </Button>
            <Button variant="success" leftIcon={<PlusIcon />}>
                Create Pool
            </Button>
            <Button variant="warning" size="sm">
                Withdraw
            </Button>
            <Button variant="danger" size="sm">
                Cancel Bet
            </Button>
            <Button variant="ghost" rightIcon={<ChevronRightIcon />}>
                View History
            </Button>
            <Button variant="link">
                Learn More
            </Button>
        </div>
    ),
    parameters: {
        docs: {
            description: {
                story: 'Button examples in the context of the casino gaming application.',
            },
        },
    },
};

// Accessibility example
export const Accessibility: Story = {
    render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Button aria-label="Add new item to cart">
                <PlusIcon />
            </Button>
            <Button disabled aria-describedby="disabled-help">
                Disabled Button
            </Button>
            <div id="disabled-help" style={{ fontSize: '12px', color: '#666' }}>
                This button is disabled because no wallet is connected
            </div>
        </div>
    ),
    parameters: {
        docs: {
            description: {
                story: 'Examples showing proper accessibility attributes and patterns.',
            },
        },
    },
};