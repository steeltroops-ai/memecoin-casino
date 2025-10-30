/**
 * GameGrid Component for responsive card layout with proper spacing
 * Based on requirements 1.3, 2.3, 6.1, 9.4
 */

'use client';

import React, { forwardRef } from 'react';
import styled, { css } from 'styled-components';

// GameGrid Props Interface
export interface GameGridProps extends React.HTMLAttributes<HTMLDivElement> {
    columns?: number | {
        mobile?: number;
        tablet?: number;
        desktop?: number;
        wide?: number;
    };
    gap?: string | {
        mobile?: string;
        tablet?: string;
        desktop?: string;
        wide?: string;
    };
    minCardWidth?: string;
    maxCardWidth?: string;
    aspectRatio?: string;
    autoFit?: boolean;
    children: React.ReactNode;
}

// Helper function to generate responsive CSS
const generateResponsiveCSS = (
    property: string,
    value: number | string | {
        mobile?: number | string;
        tablet?: number | string;
        desktop?: number | string;
        wide?: number | string;
    }
) => {
    if (typeof value === 'object') {
        return css`
      ${value.mobile && `${property}: ${typeof value.mobile === 'number' ? `repeat(${value.mobile}, 1fr)` : value.mobile};`}
      
      @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
        ${value.tablet && `${property}: ${typeof value.tablet === 'number' ? `repeat(${value.tablet}, 1fr)` : value.tablet};`}
      }
      
      @media (min-width: ${({ theme }) => theme.breakpoints.desktop}) {
        ${value.desktop && `${property}: ${typeof value.desktop === 'number' ? `repeat(${value.desktop}, 1fr)` : value.desktop};`}
      }
      
      @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
        ${value.wide && `${property}: ${typeof value.wide === 'number' ? `repeat(${value.wide}, 1fr)` : value.wide};`}
      }
    `;
    }

    return css`
    ${property}: ${typeof value === 'number' ? `repeat(${value}, 1fr)` : value};
  `;
};

// Styled GameGrid Component
const StyledGameGrid = styled.div<{
    $columns?: GameGridProps['columns'];
    $gap?: GameGridProps['gap'];
    $minCardWidth?: string;
    $maxCardWidth?: string;
    $aspectRatio?: string;
    $autoFit?: boolean;
}>`
  display: grid;
  width: 100%;
  
  /* Grid template columns with responsive support */
  ${({ $columns, $autoFit, $minCardWidth, $maxCardWidth }) => {
        if ($autoFit && $minCardWidth) {
            return css`
        grid-template-columns: repeat(
          auto-fit,
          minmax(${$minCardWidth}, ${$maxCardWidth || '1fr'})
        );
      `;
        }

        if ($columns) {
            return generateResponsiveCSS('grid-template-columns', $columns);
        }

        // Default responsive columns
        return css`
      grid-template-columns: 1fr;
      
      @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
        grid-template-columns: repeat(2, 1fr);
      }
      
      @media (min-width: ${({ theme }) => theme.breakpoints.desktop}) {
        grid-template-columns: repeat(3, 1fr);
      }
      
      @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
        grid-template-columns: repeat(4, 1fr);
      }
    `;
    }}
  
  /* Gap with responsive support */
  ${({ $gap }) => {
        if ($gap) {
            return generateResponsiveCSS('gap', $gap);
        }

        // Default responsive gap using theme spacing
        return css`
      gap: ${({ theme }) => theme.spacing[4]};
      
      @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
        gap: ${({ theme }) => theme.spacing[6]};
      }
      
      @media (min-width: ${({ theme }) => theme.breakpoints.desktop}) {
        gap: ${({ theme }) => theme.spacing[8]};
      }
    `;
    }}
  
  /* Ensure consistent aspect ratio for cards */
  ${({ $aspectRatio }) =>
        $aspectRatio &&
        css`
      & > * {
        aspect-ratio: ${$aspectRatio};
      }
    `}
  
  /* Auto-fit behavior for better responsiveness */
  ${({ $autoFit }) =>
        $autoFit &&
        css`
      justify-content: center;
      align-items: start;
    `}
  
  /* Smooth transitions for layout changes */
  transition: gap ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
  
  /* Ensure proper alignment */
  align-items: stretch;
  justify-items: stretch;
`;

// Grid Item Wrapper for additional control
const GridItem = styled.div<{
    $colSpan?: number;
    $rowSpan?: number;
    $alignSelf?: 'start' | 'center' | 'end' | 'stretch';
    $justifySelf?: 'start' | 'center' | 'end' | 'stretch';
}>`
  ${({ $colSpan }) =>
        $colSpan &&
        css`
      grid-column: span ${$colSpan};
    `}
  
  ${({ $rowSpan }) =>
        $rowSpan &&
        css`
      grid-row: span ${$rowSpan};
    `}
  
  ${({ $alignSelf }) =>
        $alignSelf &&
        css`
      align-self: ${$alignSelf};
    `}
  
  ${({ $justifySelf }) =>
        $justifySelf &&
        css`
      justify-self: ${$justifySelf};
    `}
`;

// Loading Grid Component for skeleton states
const LoadingGrid = styled(StyledGameGrid)`
  & > * {
    background: ${({ theme }) => theme.colors.secondary.lightGray};
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    animation: pulse 1.5s ease-in-out infinite;
  }
  
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }
`;

// Empty State Component
const EmptyState = styled.div`
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing[12]} ${({ theme }) => theme.spacing[6]};
  text-align: center;
  color: ${({ theme }) => theme.colors.secondary.darkGray};
  
  .icon {
    font-size: 4rem;
    margin-bottom: ${({ theme }) => theme.spacing[4]};
    opacity: 0.5;
  }
  
  .title {
    font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
    font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
    margin-bottom: ${({ theme }) => theme.spacing[2]};
    color: ${({ theme }) => theme.colors.primary.black};
  }
  
  .description {
    font-size: ${({ theme }) => theme.typography.fontSize.base};
    line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
    max-width: 400px;
  }
`;

// Main GameGrid Component
export const GameGrid = forwardRef<HTMLDivElement, GameGridProps>(
    (
        {
            columns,
            gap,
            minCardWidth = '280px',
            maxCardWidth = '400px',
            aspectRatio,
            autoFit = false,
            children,
            className,
            ...props
        },
        ref
    ) => {
        const childrenArray = React.Children.toArray(children);
        const hasChildren = childrenArray.length > 0;

        return (
            <StyledGameGrid
                ref={ref}
                $columns={columns}
                $gap={gap}
                $minCardWidth={minCardWidth}
                $maxCardWidth={maxCardWidth}
                $aspectRatio={aspectRatio}
                $autoFit={autoFit}
                className={className}
                {...props}
            >
                {hasChildren ? (
                    children
                ) : (
                    <EmptyState>
                        <div className="icon">🎮</div>
                        <div className="title">No Games Available</div>
                        <div className="description">
                            There are currently no games to display. Check back later or try refreshing the page.
                        </div>
                    </EmptyState>
                )}
            </StyledGameGrid>
        );
    }
);

GameGrid.displayName = 'GameGrid';

// Loading Grid Component for skeleton states
export const GameGridSkeleton: React.FC<{
    count?: number;
    columns?: GameGridProps['columns'];
    gap?: GameGridProps['gap'];
}> = ({ count = 6, columns, gap }) => {
    return (
        <LoadingGrid $columns={columns} $gap={gap}>
            {Array.from({ length: count }, (_, index) => (
                <div key={index} style={{ aspectRatio: '16/9', minHeight: '180px' }} />
            ))}
        </LoadingGrid>
    );
};

// Grid Item Component for advanced layouts
export const GameGridItem: React.FC<{
    colSpan?: number;
    rowSpan?: number;
    alignSelf?: 'start' | 'center' | 'end' | 'stretch';
    justifySelf?: 'start' | 'center' | 'end' | 'stretch';
    children: React.ReactNode;
}> = ({ colSpan, rowSpan, alignSelf, justifySelf, children }) => {
    return (
        <GridItem
            $colSpan={colSpan}
            $rowSpan={rowSpan}
            $alignSelf={alignSelf}
            $justifySelf={justifySelf}
        >
            {children}
        </GridItem>
    );
};

export default GameGrid;