import React from 'react';
import styled, { css } from 'styled-components';
import { media } from './Grid';

// Typography scale following DJI design principles
export type TypographyVariant =
    | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    | 'body1' | 'body2' | 'caption' | 'overline'
    | 'display1' | 'display2';

export type TypographyWeight = 'light' | 'regular' | 'medium' | 'semibold' | 'bold';
export type TypographyAlign = 'left' | 'center' | 'right' | 'justify';
export type TypographyColor = 'primary' | 'secondary' | 'accent' | 'success' | 'error' | 'warning' | 'info';

// Typography component props
export interface TypographyProps {
    variant?: TypographyVariant;
    weight?: TypographyWeight;
    align?: TypographyAlign;
    color?: TypographyColor | string;
    fluid?: boolean;
    noWrap?: boolean;
    gutterBottom?: boolean;
    component?: keyof JSX.IntrinsicElements;
    className?: string;
    children: React.ReactNode;
}

// Fluid typography scale with clamp() for smooth scaling
const fluidTypographyScale = {
    display1: 'clamp(2.5rem, 4vw + 1rem, 4rem)',      // 40px - 64px
    display2: 'clamp(2rem, 3vw + 1rem, 3rem)',        // 32px - 48px
    h1: 'clamp(1.75rem, 2.5vw + 1rem, 2.5rem)',      // 28px - 40px
    h2: 'clamp(1.5rem, 2vw + 1rem, 2rem)',           // 24px - 32px
    h3: 'clamp(1.25rem, 1.5vw + 1rem, 1.75rem)',     // 20px - 28px
    h4: 'clamp(1.125rem, 1vw + 1rem, 1.5rem)',       // 18px - 24px
    h5: 'clamp(1rem, 0.5vw + 1rem, 1.25rem)',        // 16px - 20px
    h6: 'clamp(0.875rem, 0.25vw + 1rem, 1.125rem)',  // 14px - 18px
    body1: 'clamp(0.875rem, 0.25vw + 0.75rem, 1rem)', // 14px - 16px
    body2: 'clamp(0.75rem, 0.25vw + 0.5rem, 0.875rem)', // 12px - 14px
    caption: 'clamp(0.625rem, 0.25vw + 0.5rem, 0.75rem)', // 10px - 12px
    overline: 'clamp(0.625rem, 0.25vw + 0.5rem, 0.75rem)', // 10px - 12px
};

// Static typography scale for non-fluid typography
const staticTypographyScale = {
    display1: {
        mobile: '2.5rem',   // 40px
        tablet: '3rem',     // 48px
        desktop: '3.5rem',  // 56px
        wide: '4rem',       // 64px
    },
    display2: {
        mobile: '2rem',     // 32px
        tablet: '2.25rem',  // 36px
        desktop: '2.75rem', // 44px
        wide: '3rem',       // 48px
    },
    h1: {
        mobile: '1.75rem',  // 28px
        tablet: '2rem',     // 32px
        desktop: '2.25rem', // 36px
        wide: '2.5rem',     // 40px
    },
    h2: {
        mobile: '1.5rem',   // 24px
        tablet: '1.625rem', // 26px
        desktop: '1.875rem', // 30px
        wide: '2rem',       // 32px
    },
    h3: {
        mobile: '1.25rem',  // 20px
        tablet: '1.375rem', // 22px
        desktop: '1.5rem',  // 24px
        wide: '1.75rem',    // 28px
    },
    h4: {
        mobile: '1.125rem', // 18px
        tablet: '1.25rem',  // 20px
        desktop: '1.375rem', // 22px
        wide: '1.5rem',     // 24px
    },
    h5: {
        mobile: '1rem',     // 16px
        tablet: '1.125rem', // 18px
        desktop: '1.25rem', // 20px
        wide: '1.25rem',    // 20px
    },
    h6: {
        mobile: '0.875rem', // 14px
        tablet: '1rem',     // 16px
        desktop: '1.125rem', // 18px
        wide: '1.125rem',   // 18px
    },
    body1: {
        mobile: '0.875rem', // 14px
        tablet: '1rem',     // 16px
        desktop: '1rem',    // 16px
        wide: '1rem',       // 16px
    },
    body2: {
        mobile: '0.75rem',  // 12px
        tablet: '0.875rem', // 14px
        desktop: '0.875rem', // 14px
        wide: '0.875rem',   // 14px
    },
    caption: {
        mobile: '0.625rem', // 10px
        tablet: '0.75rem',  // 12px
        desktop: '0.75rem', // 12px
        wide: '0.75rem',    // 12px
    },
    overline: {
        mobile: '0.625rem', // 10px
        tablet: '0.75rem',  // 12px
        desktop: '0.75rem', // 12px
        wide: '0.75rem',    // 12px
    },
};

// Font weights mapping
const fontWeights = {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
};

// Color mappings using DJI color palette
const colorMappings = {
    primary: 'var(--color-primary-black, #000000)',
    secondary: 'var(--color-secondary-black, #1a1a1a)',
    accent: 'var(--color-blue-primary, #0066cc)',
    success: 'var(--color-status-success, #00cc66)',
    error: 'var(--color-status-error, #ff3366)',
    warning: 'var(--color-status-warning, #ffaa00)',
    info: 'var(--color-status-info, #0099ff)',
};

// Component mapping for semantic HTML
const componentMapping: Record<TypographyVariant, keyof JSX.IntrinsicElements> = {
    display1: 'h1',
    display2: 'h1',
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    h5: 'h5',
    h6: 'h6',
    body1: 'p',
    body2: 'p',
    caption: 'span',
    overline: 'span',
};

// Generate responsive font size CSS
const generateFontSizeCSS = (variant: TypographyVariant, fluid: boolean) => {
    if (fluid) {
        return css`
      font-size: ${fluidTypographyScale[variant]};
    `;
    }

    const scale = staticTypographyScale[variant];
    return css`
    font-size: ${scale.mobile};
    
    ${media.tablet} {
      font-size: ${scale.tablet};
    }
    
    ${media.desktop} {
      font-size: ${scale.desktop};
    }
    
    ${media.wide} {
      font-size: ${scale.wide};
    }
  `;
};

// Styled Typography component
const StyledTypography = styled.div.withConfig({
    shouldForwardProp: (prop) => !['variant', 'weight', 'align', 'color', 'fluid', 'noWrap', 'gutterBottom'].includes(prop),
}) <TypographyProps>`
  margin: 0;
  font-family: var(--font-primary, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
  
  ${({ variant = 'body1', fluid = false }) => generateFontSizeCSS(variant, fluid)}
  
  ${({ weight = 'regular' }) => css`
    font-weight: ${fontWeights[weight]};
  `}
  
  ${({ align }) => align && css`
    text-align: ${align};
  `}
  
  ${({ color }) => {
        if (color && colorMappings[color as TypographyColor]) {
            return css`color: ${colorMappings[color as TypographyColor]};`;
        }
        if (color) {
            return css`color: ${color};`;
        }
        return '';
    }}
  
  ${({ noWrap }) => noWrap && css`
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  `}
  
  ${({ gutterBottom }) => gutterBottom && css`
    margin-bottom: 0.5em;
  `}
  
  /* Variant-specific styles */
  ${({ variant }) => {
        switch (variant) {
            case 'display1':
            case 'display2':
                return css`
          font-weight: ${fontWeights.bold};
          line-height: 1.2;
          letter-spacing: -0.02em;
        `;
            case 'h1':
            case 'h2':
            case 'h3':
                return css`
          font-weight: ${fontWeights.semibold};
          line-height: 1.3;
          letter-spacing: -0.01em;
        `;
            case 'h4':
            case 'h5':
            case 'h6':
                return css`
          font-weight: ${fontWeights.medium};
          line-height: 1.4;
        `;
            case 'body1':
                return css`
          line-height: 1.6;
        `;
            case 'body2':
                return css`
          line-height: 1.5;
        `;
            case 'caption':
                return css`
          line-height: 1.4;
          color: var(--color-secondary-black, #1a1a1a);
        `;
            case 'overline':
                return css`
          line-height: 1.4;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          font-weight: ${fontWeights.medium};
        `;
            default:
                return '';
        }
    }}
`;

// Typography component
export const Typography: React.FC<TypographyProps> = ({
    variant = 'body1',
    component,
    children,
    ...props
}) => {
    const Component = component || componentMapping[variant];

    return (
        <StyledTypography as={Component} variant={variant} {...props}>
            {children}
        </StyledTypography>
    );
};

// Convenience components for common typography patterns
export const Heading: React.FC<Omit<TypographyProps, 'variant'> & { level: 1 | 2 | 3 | 4 | 5 | 6 }> = ({
    level,
    children,
    ...props
}) => (
    <Typography variant={`h${level}` as TypographyVariant} {...props}>
        {children}
    </Typography>
);

export const Display: React.FC<Omit<TypographyProps, 'variant'> & { level: 1 | 2 }> = ({
    level,
    children,
    ...props
}) => (
    <Typography variant={`display${level}` as TypographyVariant} {...props}>
        {children}
    </Typography>
);

export const Body: React.FC<Omit<TypographyProps, 'variant'> & { size?: 1 | 2 }> = ({
    size = 1,
    children,
    ...props
}) => (
    <Typography variant={`body${size}` as TypographyVariant} {...props}>
        {children}
    </Typography>
);

export const Caption: React.FC<Omit<TypographyProps, 'variant'>> = ({ children, ...props }) => (
    <Typography variant="caption" {...props}>
        {children}
    </Typography>
);

export const Overline: React.FC<Omit<TypographyProps, 'variant'>> = ({ children, ...props }) => (
    <Typography variant="overline" {...props}>
        {children}
    </Typography>
);

// Default export
export default Typography;