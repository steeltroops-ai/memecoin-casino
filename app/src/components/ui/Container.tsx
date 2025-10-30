import React from 'react';
import styled, { css } from 'styled-components';
import { media } from './Grid';

// Container size variants
export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

// Container component props
export interface ContainerProps {
  size?: ContainerSize;
  padding?: boolean | string | { mobile?: string; tablet?: string; desktop?: string; wide?: string };
  margin?: boolean | string | { mobile?: string; tablet?: string; desktop?: string; wide?: string };
  center?: boolean;
  fluid?: boolean;
  className?: string;
  children: React.ReactNode;
}

// Container size configurations matching DJI/Stake design patterns
const containerSizes: Record<ContainerSize, string> = {
  sm: '640px',   // Small container for forms, modals
  md: '768px',   // Medium container for content sections
  lg: '1024px',  // Large container for main content
  xl: '1280px',  // Extra large for wide layouts
  full: '100%',  // Full width container
};

// Default responsive padding following DJI spacing principles
const defaultPadding = {
  mobile: '1rem',    // 16px on mobile
  tablet: '1.5rem',  // 24px on tablet
  desktop: '2rem',   // 32px on desktop
  wide: '2.5rem',    // 40px on wide screens
};

// Helper function to generate responsive spacing CSS
const generateResponsiveSpacing = (
  property: string,
  value: boolean | string | { mobile?: string; tablet?: string; desktop?: string; wide?: string },
  defaultValues?: { mobile?: string; tablet?: string; desktop?: string; wide?: string }
) => {
  if (value === false) {
    return css`${property}: 0;`;
  }

  if (value === true && defaultValues) {
    return css`
      ${property}: ${defaultValues.mobile || '1rem'};
      
      ${media.tablet} {
        ${property}: ${defaultValues.tablet || '1.5rem'};
      }
      
      ${media.desktop} {
        ${property}: ${defaultValues.desktop || '2rem'};
      }
      
      ${media.wide} {
        ${property}: ${defaultValues.wide || '2.5rem'};
      }
    `;
  }

  if (typeof value === 'string') {
    return css`${property}: ${value};`;
  }

  if (typeof value === 'object') {
    return css`
      ${value.mobile && `${property}: ${value.mobile};`}
      
      ${media.tablet} {
        ${value.tablet && `${property}: ${value.tablet};`}
      }
      
      ${media.desktop} {
        ${value.desktop && `${property}: ${value.desktop};`}
      }
      
      ${media.wide} {
        ${value.wide && `${property}: ${value.wide};`}
      }
    `;
  }

  return '';
};

// Styled Container component
const StyledContainer = styled.div.withConfig({
  shouldForwardProp: (prop) => !['size', 'padding', 'margin', 'center', 'fluid'].includes(prop),
}) <ContainerProps>`
  width: 100%;
  
  ${({ size = 'lg', fluid }) => !fluid && css`
    max-width: ${containerSizes[size]};
  `}
  
  ${({ center = true }) => center && css`
    margin-left: auto;
    margin-right: auto;
  `}
  
  ${({ padding = true }) => generateResponsiveSpacing('padding', padding, defaultPadding)}
  
  ${({ margin }) => margin && generateResponsiveSpacing('margin', margin)}
  
  /* Ensure container doesn't overflow on small screens */
  ${media.mobile} {
    min-width: 0;
  }
`;

// Container component
export const Container: React.FC<ContainerProps> = ({
  children,
  size = 'lg',
  padding = true,
  center = true,
  ...props
}) => {
  return (
    <StyledContainer
      size={size}
      padding={padding}
      center={center}
      {...props}
    >
      {children}
    </StyledContainer>
  );
};

// Specialized container variants for common use cases
export const PageContainer: React.FC<Omit<ContainerProps, 'size'>> = ({ children, ...props }) => (
  <Container size="xl" {...props}>
    {children}
  </Container>
);

export const ContentContainer: React.FC<Omit<ContainerProps, 'size'>> = ({ children, ...props }) => (
  <Container size="lg" {...props}>
    {children}
  </Container>
);

export const FormContainer: React.FC<Omit<ContainerProps, 'size'>> = ({ children, ...props }) => (
  <Container size="sm" {...props}>
    {children}
  </Container>
);

export const FluidContainer: React.FC<Omit<ContainerProps, 'fluid'>> = ({ children, ...props }) => (
  <Container fluid {...props}>
    {children}
  </Container>
);

// Default export
export default Container;