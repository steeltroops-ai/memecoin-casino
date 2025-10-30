/**
 * UI Components Index
 * Centralized exports for all UI components
 */

// Button component and types (temporarily disabled due to compilation issues)
// export { Button } from './Button';
// export type {
//     ButtonProps,
//     ButtonVariant,
//     ButtonSize,
//     ButtonState,
//     ButtonTheme,
//     ButtonGroupProps
// } from './Button.types';

// Layout components
export { Grid, GridItem, breakpoints, media } from './Grid';
export type { GridProps, GridItemProps } from './Grid';

export { Flex, FlexItem, Row, Column } from './Flex';
export type { FlexProps, FlexItemProps } from './Flex';

export { Container, PageContainer, ContentContainer, FormContainer, FluidContainer } from './Container';
export type { ContainerProps, ContainerSize } from './Container';

// Typography components
export {
    Typography,
    Heading,
    Display,
    Body,
    Caption,
    Overline
} from './Typography';
export type {
    TypographyProps,
    TypographyVariant,
    TypographyWeight,
    TypographyAlign,
    TypographyColor
} from './Typography';

// Header and Navigation components
export { Header } from './Header';
export { Logo } from './Logo';
export { Navigation } from './Navigation';
export { WalletConnection } from './WalletConnection';
export { MobileMenu } from './MobileMenu';

// Sidebar Navigation components
export { Sidebar } from './Sidebar';
export { NavigationItem } from './NavigationItem';
export { GameCategory } from './GameCategory';

// Game components
export { GameCard } from './GameCard';
export type { GameCardProps } from './GameCard';

export { GameGrid, GameGridSkeleton, GameGridItem } from './GameGrid';
export type { GameGridProps } from './GameGrid';

// Form components
export { Input } from './Input';
export { Card } from './Card';

// Betting interface components
export {
    BetAmountInput,
    QuickBetButtons,
    BetSlider,
    PlaceBetButton,
    BetConfirmationModal
} from './betting';
export type {
    BetAmountInputProps,
    QuickBetButtonsProps,
    BetSliderProps,
    PlaceBetButtonProps,
    BetConfirmationModalProps
} from './betting';