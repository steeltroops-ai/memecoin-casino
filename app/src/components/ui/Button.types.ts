/**
 * Button Component Type Definitions
 * Centralized types for better maintainability and reusability
 */

import { ButtonHTMLAttributes } from 'react';

// Core button variants following DJI design system
export type ButtonVariant =
    | 'primary'     // DJI blue primary - main actions
    | 'secondary'   // DJI secondary blue - secondary actions
    | 'success'     // Green - positive/success actions
    | 'warning'     // Orange - warning/caution actions
    | 'danger'      // Red - destructive/dangerous actions
    | 'ghost'       // Transparent with border - subtle actions
    | 'link';       // Text-only - navigation/links

// Button sizes following design system scale
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

// Button states for enhanced UX feedback
export type ButtonState = 'idle' | 'loading' | 'success' | 'error';

// Icon position for consistent spacing
export type IconPosition = 'left' | 'right';

// Base button props extending HTML button attributes
export interface BaseButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'size'> {
    /** Visual variant of the button */
    variant?: ButtonVariant;

    /** Size of the button */
    size?: ButtonSize;

    /** Current state of the button */
    state?: ButtonState;

    /** Whether the button is in loading state */
    loading?: boolean;

    /** Text to show during loading state */
    loadingText?: string;

    /** Whether the button should take full width */
    fullWidth?: boolean;

    /** Icon to display on the left side */
    leftIcon?: React.ReactNode;

    /** Icon to display on the right side */
    rightIcon?: React.ReactNode;

    /** Button content */
    children: React.ReactNode;
}

// Styled component props (internal use)
export interface StyledButtonProps {
    $variant: ButtonVariant;
    $size: ButtonSize;
    $fullWidth: boolean;
    $state: ButtonState;
}

// Icon wrapper props (internal use)
export interface IconWrapperProps {
    $position: IconPosition;
}

// Content wrapper props (internal use)
export interface ContentWrapperProps {
    $loading: boolean;
}

// Button theme configuration
export interface ButtonTheme {
    variants: Record<ButtonVariant, {
        background: string;
        color: string;
        border?: string;
        hover?: {
            background: string;
            color?: string;
            transform?: string;
            boxShadow?: string;
        };
        active?: {
            transform?: string;
            boxShadow?: string;
        };
    }>;

    sizes: Record<ButtonSize, {
        padding: string;
        fontSize: string;
        minHeight: string;
    }>;

    states: Record<ButtonState, {
        background?: string;
        color?: string;
        cursor?: string;
        pointerEvents?: string;
    }>;
}

// Button group props for future extension
export interface ButtonGroupProps {
    /** Buttons to group together */
    children: React.ReactNode;

    /** Orientation of the button group */
    orientation?: 'horizontal' | 'vertical';

    /** Size to apply to all buttons in group */
    size?: ButtonSize;

    /** Variant to apply to all buttons in group */
    variant?: ButtonVariant;

    /** Whether buttons should be attached (no gap) */
    attached?: boolean;
}

// Export main props interface
export type ButtonProps = BaseButtonProps;