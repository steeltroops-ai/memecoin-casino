/**
 * Main Theme Configuration
 * Combines all design tokens into a cohesive theme object
 * Based on requirements 2.1, 2.2, 7.1, 7.2
 */

import {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animations,
  breakpoints,
  zIndex
} from './tokens';
import type { Theme } from './theme.types';

// Main Theme Object
export const theme: Theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animations,
  breakpoints,
  zIndex,
};

// Dark Theme Variant (Primary theme for casino interface)
export const darkTheme: Theme = {
  ...theme,
  colors: {
    ...theme.colors,
    // Override specific colors for dark theme
    primary: {
      ...theme.colors.primary,
      // Keep DJI colors as-is since they're designed for dark interfaces
    },
  },
};

// Light Theme Variant (Alternative theme)
export const lightTheme: Theme = {
  ...theme,
  colors: {
    ...theme.colors,
    primary: {
      black: '#ffffff',
      white: '#000000',
    },
    secondary: {
      black: '#f8f9fa',
      darkGray: '#e9ecef',
      lightGray: '#1a1a1a',
    },
  },
};

// Theme Utilities
export const getColor = (theme: Theme, colorPath: string): string => {
  const paths = colorPath.split('.');
  let value: unknown = theme.colors;

  for (const path of paths) {
    value = (value as Record<string, unknown>)?.[path];
  }

  return (typeof value === 'string' ? value : colorPath);
};

export const getSpacing = (theme: Theme, spacingKey: keyof typeof spacing): string => {
  return theme.spacing[spacingKey];
};

export const getFontSize = (theme: Theme, sizeKey: keyof typeof typography.fontSize): string => {
  return theme.typography.fontSize[sizeKey];
};

export const getShadow = (theme: Theme, shadowKey: keyof typeof shadows): string => {
  return theme.shadows[shadowKey];
};

// Media Query Helpers
export const mediaQueries = {
  mobile: `@media (min-width: ${breakpoints.mobile})`,
  tablet: `@media (min-width: ${breakpoints.tablet})`,
  desktop: `@media (min-width: ${breakpoints.desktop})`,
  wide: `@media (min-width: ${breakpoints.wide})`,
  ultrawide: `@media (min-width: ${breakpoints.ultrawide})`,

  // Max-width queries
  maxMobile: `@media (max-width: ${parseInt(breakpoints.tablet) - 1}px)`,
  maxTablet: `@media (max-width: ${parseInt(breakpoints.desktop) - 1}px)`,
  maxDesktop: `@media (max-width: ${parseInt(breakpoints.wide) - 1}px)`,
};

// Common Style Mixins
export const mixins = {
  // Flexbox utilities
  flexCenter: `
    display: flex;
    align-items: center;
    justify-content: center;
  `,

  flexBetween: `
    display: flex;
    align-items: center;
    justify-content: space-between;
  `,

  flexColumn: `
    display: flex;
    flex-direction: column;
  `,

  // Text utilities
  textEllipsis: `
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  // Transition utilities
  transition: (property = 'all', duration = animations.duration.normal, easing = animations.easing.easeInOut) => `
    transition: ${property} ${duration} ${easing};
  `,

  // Hover effects
  hoverGlow: `
    transition: box-shadow ${animations.duration.normal} ${animations.easing.easeInOut};
    
    &:hover {
      box-shadow: ${shadows.glow};
    }
  `,

  // Focus styles
  focusRing: `
    outline: 2px solid ${colors.blue.bright};
    outline-offset: 2px;
  `,

  // Card styles
  card: `
    background: ${colors.primary.white};
    border-radius: ${borderRadius.lg};
    box-shadow: ${shadows.md};
    padding: ${spacing[6]};
  `,

  // Button reset
  buttonReset: `
    border: none;
    background: none;
    padding: 0;
    margin: 0;
    cursor: pointer;
    font-family: inherit;
  `,
};

export default theme;