/**
 * Design Tokens - DJI Color Palette and Stake-inspired Spacing/Typography
 * Based on requirements 2.1, 2.2, 7.1, 7.2
 */

// Type definitions for better type safety
export type ColorValue = string;
export type SpacingValue = string;
export type FontSizeValue = string;
export type FontWeightValue = number;

export interface ColorPalette {
    [key: string]: ColorValue | ColorPalette;
}

export interface ThemeTokens {
    colors: typeof colors;
    typography: typeof typography;
    spacing: typeof spacing;
    borderRadius: typeof borderRadius;
    shadows: typeof shadows;
    animations: typeof animations;
    breakpoints: typeof breakpoints;
    zIndex: typeof zIndex;
    components: typeof components;
}

// DJI-inspired Color Palette (Requirement 2.1)
export const colors = {
    // Primary Colors
    primary: {
        black: '#000000',
        white: '#ffffff',
    },

    // Secondary Colors
    secondary: {
        black: '#1a1a1a',
        darkGray: '#2d2d2d',
        lightGray: '#f8f9fa',
    },

    // Dark Theme Colors
    dark: {
        bg: '#0f0f0f',
        surface: '#1a1a1a',
        border: '#374151',
        text: {
            primary: '#ffffff',
            secondary: '#d1d5db',
            muted: '#9ca3af',
        },
    },

    // Gray Scale
    gray: {
        50: '#f9fafb',
        100: '#f3f4f6',
        200: '#e5e7eb',
        300: '#d1d5db',
        400: '#9ca3af',
        500: '#6b7280',
        600: '#4b5563',
        700: '#374151',
        800: '#1f2937',
        900: '#111827',
    },

    // DJI Signature Blues (Requirement 2.2)
    blue: {
        primary: '#0066cc',
        secondary: '#004499',
        bright: '#00aaff',
        light: '#0099ff',
    },

    // Accent Colors
    accent: {
        orange: '#ff6600',
    },

    // Status Colors
    status: {
        success: '#00cc66',
        error: '#ff3366',
        warning: '#ffaa00',
        info: '#0099ff',
    },

    // Neon Colors (existing brand colors)
    neon: {
        green: '#10b981',
        purple: '#8b5cf6',
        blue: '#3b82f6',
    },

    // Gaming-specific colors
    gaming: {
        win: '#00ff88',
        loss: '#ff4757',
        jackpot: '#ffd700',
        roulette: {
            red: '#dc2626',
            black: '#1f2937',
            green: '#059669',
        },
        dice: {
            face: '#f8fafc',
            dot: '#1f2937',
        },
    },

    // Gradients
    gradients: {
        primary: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
        blue: 'linear-gradient(135deg, #0066cc 0%, #004499 100%)',
        card: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
    },
};

// Stake-inspired Typography Scale (Requirement 7.1)
export const typography = {
    fontFamily: {
        primary: 'var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        mono: 'var(--font-jetbrains-mono), "Fira Code", Consolas, monospace',
    },

    fontSize: {
        xs: '0.75rem',    // 12px
        sm: '0.875rem',   // 14px
        base: '1rem',     // 16px
        lg: '1.125rem',   // 18px
        xl: '1.25rem',    // 20px
        '2xl': '1.5rem',  // 24px
        '3xl': '1.875rem', // 30px
        '4xl': '2.25rem', // 36px
        '5xl': '3rem',    // 48px
        '6xl': '3.75rem', // 60px
    },

    fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
        extrabold: 800,
    },

    lineHeight: {
        tight: 1.25,
        normal: 1.5,
        relaxed: 1.75,
    },

    letterSpacing: {
        tight: '-0.025em',
        normal: '0',
        wide: '0.025em',
    },
} as const;

// Stake-inspired Spacing Scale (Requirement 7.2)
export const spacing = {
    0: '0',
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    8: '2rem',      // 32px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
    24: '6rem',     // 96px
    32: '8rem',     // 128px
} as const;

// Border Radius Scale
export const borderRadius = {
    none: '0',
    sm: '0.125rem',   // 2px
    base: '0.25rem',  // 4px
    md: '0.375rem',   // 6px
    lg: '0.5rem',     // 8px
    xl: '0.75rem',    // 12px
    '2xl': '1rem',    // 16px
    '3xl': '1.5rem',  // 24px
    full: '9999px',
} as const;

// Shadow Scale
export const shadows = {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    glow: '0 0 20px rgba(0, 170, 255, 0.3)',
    glowHover: '0 0 30px rgba(0, 170, 255, 0.5)',
} as const;

// Animation Configuration
export const animations = {
    duration: {
        fast: '150ms',
        normal: '250ms',
        slow: '300ms',
        slower: '500ms',
    },

    easing: {
        linear: 'linear',
        easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
        easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
        easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    },
} as const;

// Breakpoints for Responsive Design
export const breakpoints = {
    mobile: '320px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1440px',
    ultrawide: '1920px',
} as const;

// Z-Index Scale
export const zIndex = {
    hide: -1,
    auto: 'auto',
    base: 0,
    docked: 10,
    dropdown: 1000,
    sticky: 1100,
    banner: 1200,
    overlay: 1300,
    modal: 1400,
    popover: 1500,
    skipLink: 1600,
    toast: 1700,
    tooltip: 1800,
} as const;

// Component Tokens
export const components = {
    button: {
        height: {
            sm: '2rem',      // 32px
            md: '2.5rem',    // 40px
            lg: '3rem',      // 48px
        },
        padding: {
            sm: '0.5rem 1rem',
            md: '0.75rem 1.5rem',
            lg: '1rem 2rem',
        },
    },

    card: {
        padding: {
            sm: '1rem',
            md: '1.5rem',
            lg: '2rem',
        },
        background: {
            primary: 'rgba(255, 255, 255, 0.05)',
            secondary: 'rgba(255, 255, 255, 0.02)',
        },
        border: {
            default: '1px solid rgba(255, 255, 255, 0.1)',
            hover: '1px solid rgba(16, 185, 129, 0.5)',
        },
    },

    input: {
        height: {
            sm: '2rem',
            md: '2.5rem',
            lg: '3rem',
        },
        padding: '0.75rem 1rem',
        background: 'rgba(0, 0, 0, 0.3)',
        border: {
            default: '1px solid rgba(255, 255, 255, 0.2)',
            focus: '1px solid #0066cc',
            error: '1px solid #ff3366',
        },
    },

    header: {
        height: '4rem', // 64px
        background: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
    },

    sidebar: {
        width: {
            expanded: '17.5rem', // 280px
            collapsed: '4rem',   // 64px
        },
        background: 'rgba(26, 26, 26, 0.95)',
    },
} as const;

// Utility functions for token usage
export const getColor = (path: string): ColorValue => {
    const keys = path.split('.');
    let current: any = colors;

    for (const key of keys) {
        if (current && typeof current === 'object' && key in current) {
            current = current[key];
        } else {
            console.warn(`Color token not found: ${path}`);
            return '#000000'; // fallback
        }
    }

    return typeof current === 'string' ? current : '#000000';
};

export const getSpacing = (key: keyof typeof spacing): SpacingValue => {
    return spacing[key] || '0';
};

export const getFontSize = (key: keyof typeof typography.fontSize): FontSizeValue => {
    return typography.fontSize[key] || typography.fontSize.base;
};

// Theme object for easy consumption
export const theme: ThemeTokens = {
    colors,
    typography,
    spacing,
    borderRadius,
    shadows,
    animations,
    breakpoints,
    zIndex,
    components,
} as const;

// CSS Custom Properties generator
export const generateCSSVariables = (): Record<string, string> => {
    const cssVars: Record<string, string> = {};

    // Generate color variables
    const flattenColors = (obj: any, prefix = '--color'): void => {
        Object.entries(obj).forEach(([key, value]) => {
            if (typeof value === 'string') {
                cssVars[`${prefix}-${key}`] = value;
            } else if (typeof value === 'object' && value !== null) {
                flattenColors(value, `${prefix}-${key}`);
            }
        });
    };

    flattenColors(colors);

    // Generate spacing variables
    Object.entries(spacing).forEach(([key, value]) => {
        cssVars[`--spacing-${key}`] = value;
    });

    // Generate typography variables
    Object.entries(typography.fontSize).forEach(([key, value]) => {
        cssVars[`--font-size-${key}`] = value;
    });

    return cssVars;
};