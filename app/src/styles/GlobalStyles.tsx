/**
 * Global Styles with Styled Components
 * Integrates with Tailwind CSS and provides theme-aware global styles
 * Based on requirements 2.1, 2.2, 7.1, 7.2
 */

'use client';

import { createGlobalStyle } from 'styled-components';
import type { Theme } from './theme.types';

export const GlobalStyles = createGlobalStyle<{ theme: Theme }>`
  /* Fonts will be loaded via Next.js font optimization in layout.tsx */

  /* CSS Custom Properties for theme integration */
  :root {
    /* DJI Color Palette */
    --color-primary-black: ${({ theme }) => theme.colors.primary.black};
    --color-primary-white: ${({ theme }) => theme.colors.primary.white};
    --color-secondary-black: ${({ theme }) => theme.colors.secondary.black};
    --color-secondary-dark-gray: ${({ theme }) => theme.colors.secondary.darkGray};
    --color-secondary-light-gray: ${({ theme }) => theme.colors.secondary.lightGray};
    
    /* DJI Blues */
    --color-blue-primary: ${({ theme }) => theme.colors.blue.primary};
    --color-blue-secondary: ${({ theme }) => theme.colors.blue.secondary};
    --color-blue-bright: ${({ theme }) => theme.colors.blue.bright};
    --color-blue-light: ${({ theme }) => theme.colors.blue.light};
    
    /* Accent Colors */
    --color-accent-orange: ${({ theme }) => theme.colors.accent.orange};
    
    /* Status Colors */
    --color-status-success: ${({ theme }) => theme.colors.status.success};
    --color-status-error: ${({ theme }) => theme.colors.status.error};
    --color-status-warning: ${({ theme }) => theme.colors.status.warning};
    --color-status-info: ${({ theme }) => theme.colors.status.info};
    
    /* Typography */
    --font-family-primary: ${({ theme }) => theme.typography.fontFamily.primary};
    --font-family-mono: ${({ theme }) => theme.typography.fontFamily.mono};
    
    /* Spacing */
    --spacing-1: ${({ theme }) => theme.spacing[1]};
    --spacing-2: ${({ theme }) => theme.spacing[2]};
    --spacing-3: ${({ theme }) => theme.spacing[3]};
    --spacing-4: ${({ theme }) => theme.spacing[4]};
    --spacing-6: ${({ theme }) => theme.spacing[6]};
    --spacing-8: ${({ theme }) => theme.spacing[8]};
    
    /* Border Radius */
    --border-radius-sm: ${({ theme }) => theme.borderRadius.sm};
    --border-radius-base: ${({ theme }) => theme.borderRadius.base};
    --border-radius-lg: ${({ theme }) => theme.borderRadius.lg};
    --border-radius-xl: ${({ theme }) => theme.borderRadius.xl};
    
    /* Shadows */
    --shadow-sm: ${({ theme }) => theme.shadows.sm};
    --shadow-md: ${({ theme }) => theme.shadows.md};
    --shadow-lg: ${({ theme }) => theme.shadows.lg};
    --shadow-glow: ${({ theme }) => theme.shadows.glow};
    --shadow-glow-hover: ${({ theme }) => theme.shadows.glowHover};
    
    /* Animation */
    --animation-duration-fast: ${({ theme }) => theme.animations.duration.fast};
    --animation-duration-normal: ${({ theme }) => theme.animations.duration.normal};
    --animation-duration-slow: ${({ theme }) => theme.animations.duration.slow};
    --animation-easing-ease-in-out: ${({ theme }) => theme.animations.easing.easeInOut};
  }

  /* Reset and Base Styles */
  * {
    box-sizing: border-box;
  }

  html {
    scroll-behavior: smooth;
    font-size: 16px;
  }

  body {
    margin: 0;
    padding: 0;
    font-family: var(--font-family-primary);
    font-size: ${({ theme }) => theme.typography.fontSize.base};
    font-weight: ${({ theme }) => theme.typography.fontWeight.normal};
    line-height: ${({ theme }) => theme.typography.lineHeight.normal};
    color: var(--color-primary-white);
    background-color: var(--color-primary-black);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }

  /* Focus styles for accessibility */
  *:focus {
    outline: 2px solid var(--color-blue-bright);
    outline-offset: 2px;
  }

  /* Button focus styles */
  button:focus {
    outline: 2px solid var(--color-blue-bright);
    outline-offset: 2px;
  }

  /* Link styles */
  a {
    color: var(--color-blue-primary);
    text-decoration: none;
    transition: color var(--animation-duration-normal) var(--animation-easing-ease-in-out);
    
    &:hover {
      color: var(--color-blue-bright);
    }
    
    &:focus {
      outline: 2px solid var(--color-blue-bright);
      outline-offset: 2px;
    }
  }

  /* Heading styles with DJI typography */
  h1, h2, h3, h4, h5, h6 {
    margin: 0;
    font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
    line-height: ${({ theme }) => theme.typography.lineHeight.tight};
    color: var(--color-primary-white);
  }

  h1 {
    font-size: ${({ theme }) => theme.typography.fontSize['4xl']};
    font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  }

  h2 {
    font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  }

  h3 {
    font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  }

  h4 {
    font-size: ${({ theme }) => theme.typography.fontSize.xl};
  }

  h5 {
    font-size: ${({ theme }) => theme.typography.fontSize.lg};
  }

  h6 {
    font-size: ${({ theme }) => theme.typography.fontSize.base};
  }

  /* Paragraph styles */
  p {
    margin: 0 0 ${({ theme }) => theme.spacing[4]} 0;
    color: var(--color-primary-white);
  }

  /* Code styles */
  code, pre {
    font-family: var(--font-family-mono);
    background-color: var(--color-secondary-dark-gray);
    border-radius: var(--border-radius-base);
  }

  code {
    padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[2]};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
  }

  pre {
    padding: ${({ theme }) => theme.spacing[4]};
    overflow-x: auto;
    
    code {
      padding: 0;
      background: none;
    }
  }

  /* Form element styles */
  input, textarea, select {
    font-family: var(--font-family-primary);
    font-size: ${({ theme }) => theme.typography.fontSize.base};
  }

  /* Button reset */
  button {
    font-family: var(--font-family-primary);
    cursor: pointer;
    border: none;
    background: none;
    padding: 0;
    margin: 0;
  }

  /* Scrollbar styles for webkit browsers */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: var(--color-secondary-black);
  }

  ::-webkit-scrollbar-thumb {
    background: var(--color-secondary-dark-gray);
    border-radius: var(--border-radius-base);
    
    &:hover {
      background: var(--color-blue-primary);
    }
  }

  /* Selection styles */
  ::selection {
    background-color: var(--color-blue-primary);
    color: var(--color-primary-white);
  }

  ::-moz-selection {
    background-color: var(--color-blue-primary);
    color: var(--color-primary-white);
  }

  /* Utility classes for common patterns */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .focus-visible {
    outline: 2px solid var(--color-blue-bright);
    outline-offset: 2px;
  }

  /* Animation classes */
  .animate-fade-in {
    animation: fadeIn var(--animation-duration-normal) var(--animation-easing-ease-in-out);
  }

  .animate-slide-up {
    animation: slideUp var(--animation-duration-normal) var(--animation-easing-ease-in-out);
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* Reduced motion preferences */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;