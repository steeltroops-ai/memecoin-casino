/**
 * TypeScript interfaces for consistent theming
 * Based on requirements 2.1, 2.2, 7.1, 7.2
 */

import { colors, typography, spacing, borderRadius, shadows, animations, breakpoints, zIndex } from './tokens';

// Color Palette Types
export type ColorPalette = typeof colors;
export type PrimaryColors = typeof colors.primary;
export type SecondaryColors = typeof colors.secondary;
export type BlueColors = typeof colors.blue;
export type AccentColors = typeof colors.accent;
export type StatusColors = typeof colors.status;
export type GradientColors = typeof colors.gradients;

// Typography Types
export type TypographyConfig = typeof typography;
export type FontFamily = typeof typography.fontFamily;
export type FontSize = typeof typography.fontSize;
export type FontWeight = typeof typography.fontWeight;
export type LineHeight = typeof typography.lineHeight;
export type LetterSpacing = typeof typography.letterSpacing;

// Spacing Types
export type SpacingScale = typeof spacing;
export type BorderRadiusScale = typeof borderRadius;
export type ShadowScale = typeof shadows;

// Animation Types
export type AnimationConfig = typeof animations;
export type AnimationDuration = typeof animations.duration;
export type AnimationEasing = typeof animations.easing;

// Layout Types
export type Breakpoints = typeof breakpoints;
export type ZIndexScale = typeof zIndex;

// Complete Theme Interface
export interface Theme {
    colors: ColorPalette;
    typography: TypographyConfig;
    spacing: SpacingScale;
    borderRadius: BorderRadiusScale;
    shadows: ShadowScale;
    animations: AnimationConfig;
    breakpoints: Breakpoints;
    zIndex: ZIndexScale;
}

// Component Theme Props
export interface ThemeProps {
    theme: Theme;
}

// Styled Components Theme Extension
declare module 'styled-components' {
    export interface DefaultTheme extends Theme {
        // This interface extends Theme with all its properties
    }
}

// Common Style Props for Components
export interface BaseStyleProps {
    margin?: keyof SpacingScale;
    padding?: keyof SpacingScale;
    color?: string;
    backgroundColor?: string;
    borderRadius?: keyof BorderRadiusScale;
    shadow?: keyof ShadowScale;
}

// Responsive Style Props
export interface ResponsiveStyleProps {
    mobile?: Partial<BaseStyleProps>;
    tablet?: Partial<BaseStyleProps>;
    desktop?: Partial<BaseStyleProps>;
    wide?: Partial<BaseStyleProps>;
}

// Animation Style Props
export interface AnimationStyleProps {
    duration?: keyof AnimationDuration;
    easing?: keyof AnimationEasing;
    hover?: boolean;
    focus?: boolean;
}

// Complete Style Props Interface
export interface StyleProps extends BaseStyleProps, ResponsiveStyleProps, AnimationStyleProps {
    className?: string;
}

// Theme Context Types
export interface ThemeContextValue {
    theme: Theme;
    isDarkMode: boolean;
    toggleDarkMode: () => void;
}

// Component Variant Types
export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'success' | 'error' | 'warning';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export type InputVariant = 'default' | 'error' | 'success' | 'warning';
export type InputSize = 'sm' | 'md' | 'lg';

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'glass';

// Utility Types for Theme Values
export type ThemeColorValue =
    | keyof PrimaryColors
    | keyof SecondaryColors
    | keyof BlueColors
    | keyof AccentColors
    | keyof StatusColors
    | string;

export type ThemeSpacingValue = keyof SpacingScale | string;
export type ThemeFontSizeValue = keyof FontSize | string;
export type ThemeFontWeightValue = keyof FontWeight | number;