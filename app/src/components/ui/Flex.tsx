import React from 'react';
import styled, { css } from 'styled-components';
import { media } from './Grid';

// Flex system types
export interface FlexProps {
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse' | {
    mobile?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
    tablet?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
    desktop?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
    wide?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  };
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  gap?: string | { mobile?: string; tablet?: string; desktop?: string; wide?: string };
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
  alignContent?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'space-between' | 'space-around';
  className?: string;
  children: React.ReactNode;
}

export interface FlexItemProps {
  flex?: string | number;
  grow?: number;
  shrink?: number;
  basis?: string;
  alignSelf?: 'auto' | 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
  order?: number;
  className?: string;
  children: React.ReactNode;
}

// Helper function to generate responsive CSS for flex properties
const generateResponsiveFlexCSS = (
  property: string,
  value: string | { mobile?: string; tablet?: string; desktop?: string; wide?: string }
) => {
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

  return css`
    ${property}: ${value};
  `;
};

// Styled Flex component
const StyledFlex = styled.div.withConfig({
  shouldForwardProp: (prop) => !['direction', 'wrap', 'gap', 'alignItems', 'justifyContent', 'alignContent'].includes(prop),
}) <FlexProps>`
  display: flex;
  
  ${({ direction }) => direction && generateResponsiveFlexCSS('flex-direction', direction)}
  
  ${({ wrap }) => wrap && css`
    flex-wrap: ${wrap};
  `}
  
  ${({ gap }) => gap && (
    typeof gap === 'object'
      ? css`
          ${gap.mobile && `gap: ${gap.mobile};`}
          
          ${media.tablet} {
            ${gap.tablet && `gap: ${gap.tablet};`}
          }
          
          ${media.desktop} {
            ${gap.desktop && `gap: ${gap.desktop};`}
          }
          
          ${media.wide} {
            ${gap.wide && `gap: ${gap.wide};`}
          }
        `
      : css`gap: ${gap};`
  )}
  
  ${({ alignItems }) => alignItems && css`
    align-items: ${alignItems};
  `}
  
  ${({ justifyContent }) => justifyContent && css`
    justify-content: ${justifyContent};
  `}
  
  ${({ alignContent }) => alignContent && css`
    align-content: ${alignContent};
  `}
`;

// Styled FlexItem component
const StyledFlexItem = styled.div.withConfig({
  shouldForwardProp: (prop) => !['flex', 'grow', 'shrink', 'basis', 'alignSelf', 'order'].includes(prop),
}) <FlexItemProps>`
  ${({ flex }) => flex && css`
    flex: ${flex};
  `}
  
  ${({ grow }) => grow !== undefined && css`
    flex-grow: ${grow};
  `}
  
  ${({ shrink }) => shrink !== undefined && css`
    flex-shrink: ${shrink};
  `}
  
  ${({ basis }) => basis && css`
    flex-basis: ${basis};
  `}
  
  ${({ alignSelf }) => alignSelf && css`
    align-self: ${alignSelf};
  `}
  
  ${({ order }) => order !== undefined && css`
    order: ${order};
  `}
`;

// Flex component
export const Flex: React.FC<FlexProps> = ({ children, ...props }) => {
  return (
    <StyledFlex {...props}>
      {children}
    </StyledFlex>
  );
};

// FlexItem component
export const FlexItem: React.FC<FlexItemProps> = ({ children, ...props }) => {
  return (
    <StyledFlexItem {...props}>
      {children}
    </StyledFlexItem>
  );
};

// Convenience components for common flex patterns
export const Row: React.FC<Omit<FlexProps, 'direction'>> = ({ children, ...props }) => (
  <Flex direction="row" {...props}>
    {children}
  </Flex>
);

export const Column: React.FC<Omit<FlexProps, 'direction'>> = ({ children, ...props }) => (
  <Flex direction="column" {...props}>
    {children}
  </Flex>
);

// Default export
export default Flex;