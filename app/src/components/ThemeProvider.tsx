/**
 * Theme Provider Component
 * Provides theme context and styled-components integration
 * Based on requirements 2.1, 2.2, 7.1, 7.2
 */

'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ThemeProvider as StyledThemeProvider } from 'styled-components';
import { darkTheme, lightTheme } from '../styles/theme';
import { GlobalStyles } from '../styles/GlobalStyles';
import type { Theme, ThemeContextValue } from '../styles/theme.types';

// Theme Context
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// Theme Provider Props
interface ThemeProviderProps {
    children: ReactNode;
    defaultTheme?: 'dark' | 'light';
}

// Theme Provider Component
export const ThemeProvider: React.FC<ThemeProviderProps> = ({
    children,
    defaultTheme = 'dark'
}) => {
    const [isDarkMode, setIsDarkMode] = useState(defaultTheme === 'dark');
    const [currentTheme, setCurrentTheme] = useState<Theme>(
        defaultTheme === 'dark' ? darkTheme : lightTheme
    );

    // Load theme preference from localStorage on mount
    useEffect(() => {
        const savedTheme = localStorage.getItem('casino-theme');
        if (savedTheme) {
            const isDark = savedTheme === 'dark';
            setIsDarkMode(isDark);
            setCurrentTheme(isDark ? darkTheme : lightTheme);
        }
    }, []);

    // Update theme when isDarkMode changes
    useEffect(() => {
        setCurrentTheme(isDarkMode ? darkTheme : lightTheme);
        localStorage.setItem('casino-theme', isDarkMode ? 'dark' : 'light');

        // Update document class for Tailwind dark mode
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDarkMode]);

    const toggleDarkMode = () => {
        setIsDarkMode(prev => !prev);
    };

    const contextValue: ThemeContextValue = {
        theme: currentTheme,
        isDarkMode,
        toggleDarkMode,
    };

    return (
        <ThemeContext.Provider value={contextValue}>
            <StyledThemeProvider theme={currentTheme}>
                <GlobalStyles />
                {children}
            </StyledThemeProvider>
        </ThemeContext.Provider>
    );
};

// Custom hook to use theme context
export const useTheme = (): ThemeContextValue => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

// Hook to get current theme object
export const useThemeObject = (): Theme => {
    const { theme } = useTheme();
    return theme;
};

// Hook for responsive breakpoints
export const useBreakpoint = () => {
    const { theme } = useTheme();
    const [currentBreakpoint, setCurrentBreakpoint] = useState<keyof typeof theme.breakpoints>('mobile');

    useEffect(() => {
        const checkBreakpoint = () => {
            const width = window.innerWidth;

            if (width >= parseInt(theme.breakpoints.ultrawide)) {
                setCurrentBreakpoint('ultrawide');
            } else if (width >= parseInt(theme.breakpoints.wide)) {
                setCurrentBreakpoint('wide');
            } else if (width >= parseInt(theme.breakpoints.desktop)) {
                setCurrentBreakpoint('desktop');
            } else if (width >= parseInt(theme.breakpoints.tablet)) {
                setCurrentBreakpoint('tablet');
            } else {
                setCurrentBreakpoint('mobile');
            }
        };

        checkBreakpoint();
        window.addEventListener('resize', checkBreakpoint);

        return () => window.removeEventListener('resize', checkBreakpoint);
    }, [theme.breakpoints]);

    return {
        currentBreakpoint,
        isMobile: currentBreakpoint === 'mobile',
        isTablet: currentBreakpoint === 'tablet',
        isDesktop: currentBreakpoint === 'desktop',
        isWide: currentBreakpoint === 'wide',
        isUltrawide: currentBreakpoint === 'ultrawide',
    };
};

export default ThemeProvider;