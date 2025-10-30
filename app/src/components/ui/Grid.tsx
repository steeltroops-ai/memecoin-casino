import React from 'react';
import styled, { css } from 'styled-components';

// Breakpoint system matching our design tokens
export const breakpoints = {
  mobile: '320px',
  tablet: '768px',
  desktop: '1024px',
  wide: '1440px',
  ultrawide: '1920px',
} as const;

// Media query helpers
export const media = {
  mobile: `@media (min-width: ${breakpoints.mobile})`,
  tablet: `@media (min-width: ${breakpoints.tablet})`,
  desktop: `@media (min-width: ${breakpoints.desktop})`,
  wide: `@media (min-width: ${breakpoints.wide})`,
  ultrawide: `@media (min-width: ${breakpoints.ultrawide})`,
} as const;

// Grid system types
export interface GridProps {
  columns?: number | { mobile?: number; tablet?: number; desktop?: number; wide?: number };
  gap?: string | { mobile?: string; tablet?: string; desktop?: string; wide?: string };
  rows?: number | 'auto';
  alignItems?: 'start' | 'center' | 'end' | 'stretch';
  justifyContent?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
  className?: string;
  children: React.ReactNode;
}

export interface GridItemProps {
  colSpan?: number | { mobile?: number; tablet?: number; desktop?: number; wide?: number };
  rowSpan?: number;
  colStart?: number;
  rowStart?: number;
  alignSelf?: 'start' | 'center' | 'end' | 'stretch';
  justifySelf?: 'start' | 'center' | 'end' | 'stretch';
  className?: string;
  children: React.ReactNode;
}

// Helper function to generate responsive CSS
const generateResponsiveCSS = (
  property: string,
  value: number | string | { mobile?: number | string; tablet?: number | string; desktop?: number | string; wide?: number | string }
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

// Styled Grid component
const StyledGrid = styled.div.withConfig({
  shouldForwardProp: (prop) => !['columns', 'gap', 'rows', 'alignItems', 'justifyContent'].includes(prop),
}) <GridProps>`
  display: grid;
  
  ${({ columns }) => columns && generateResponsiveCSS(
  'grid-template-columns',
  typeof columns === 'object'
    ? Object.fromEntries(
      Object.entries(columns).map(([key, val]) => [key, `repeat(${val}, 1fr)`])
    )
    : `repeat(${columns}, 1fr)`
)}
  
  ${({ gap }) => gap && generateResponsiveCSS('gap', gap)}
  
  ${({ rows }) => rows && css`
    grid-template-rows: ${rows === 'auto' ? 'auto' : `repeat(${rows}, 1fr)`};
  `}
  
  ${({ alignItems }) => alignItems && css`
    align-items: ${alignItems};
  `}
  
  ${({ justifyContent }) => justifyContent && css`
    justify-content: ${justifyContent};
  `}
`;

// Styled GridItem component
const StyledGridItem = styled.div.withConfig({
  shouldForwardProp: (prop) => !['colSpan', 'rowSpan', 'colStart', 'rowStart', 'alignSelf', 'justifySelf'].includes(prop),
}) <GridItemProps>`
  ${({ colSpan }) => colSpan && generateResponsiveCSS(
  'grid-column',
  typeof colSpan === 'object'
    ? Object.fromEntries(
      Object.entries(colSpan).map(([key, val]) => [key, `span ${val}`])
    )
    : `span ${colSpan}`
)}
  
  ${({ rowSpan }) => rowSpan && css`
    grid-row: span ${rowSpan};
  `}
  
  ${({ colStart }) => colStart && css`
    grid-column-start: ${colStart};
  `}
  
  ${({ rowStart }) => rowStart && css`
    grid-row-start: ${rowStart};
  `}
  
  ${({ alignSelf }) => alignSelf && css`
    align-self: ${alignSelf};
  `}
  
  ${({ justifySelf }) => justifySelf && css`
    justify-self: ${justifySelf};
  `}
`;

// Grid component
export const Grid: React.FC<GridProps> = ({ children, ...props }) => {
  return (
    <StyledGrid {...props}>
      {children}
    </StyledGrid>
  );
};

// GridItem component
export const GridItem: React.FC<GridItemProps> = ({ children, ...props }) => {
  return (
    <StyledGridItem {...props}>
      {children}
    </StyledGridItem>
  );
};

// Default export
export default Grid;