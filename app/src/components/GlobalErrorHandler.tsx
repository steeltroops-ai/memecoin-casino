'use client';

import { useEffect } from 'react';
import { initializeGlobalErrorHandler, cleanupGlobalErrorHandler } from '../utils/globalErrorHandler';

/**
 * Component to initialize global error handling
 * Should be mounted once at the app level
 */
export const GlobalErrorHandler: React.FC = () => {
    useEffect(() => {
        initializeGlobalErrorHandler();

        return () => {
            cleanupGlobalErrorHandler();
        };
    }, []);

    // This component doesn't render anything
    return null;
};