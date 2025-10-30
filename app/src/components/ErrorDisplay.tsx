'use client';

import React, { FC, useState } from 'react';
import { parseAnchorError, isRetryableError, formatErrorMessage } from '../utils/errors';

interface ErrorDisplayProps {
    error: unknown;
    onRetry?: () => void;
    onDismiss?: () => void;
    showDetails?: boolean;
    className?: string;
}

export const ErrorDisplay: FC<ErrorDisplayProps> = ({
    error,
    onRetry,
    onDismiss,
    showDetails = false,
    className = ''
}) => {
    const [showFullDetails, setShowFullDetails] = useState(false);

    if (!error) return null;

    const parsedError = parseAnchorError(error);
    const canRetry = isRetryableError(error);
    const userMessage = formatErrorMessage(error);

    const getErrorIcon = () => {
        switch (parsedError.name) {
            case 'UserRejected':
                return '🚫';
            case 'InsufficientFunds':
                return '💰';
            case 'NetworkError':
                return '🌐';
            case 'BlockhashNotFound':
                return '⏰';
            default:
                return '⚠️';
        }
    };

    const getErrorColor = () => {
        switch (parsedError.name) {
            case 'UserRejected':
                return 'border-yellow-500 bg-yellow-900/20';
            case 'NetworkError':
                return 'border-blue-500 bg-blue-900/20';
            default:
                return 'border-red-500 bg-red-900/20';
        }
    };

    return (
        <div className={`rounded-lg border p-4 ${getErrorColor()} ${className}`}>
            <div className="flex items-start space-x-3">
                <div className="text-2xl">{getErrorIcon()}</div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-white">
                            {parsedError.name === 'UserRejected' ? 'Transaction Cancelled' :
                                parsedError.name === 'NetworkError' ? 'Connection Issue' :
                                    parsedError.name === 'InsufficientFunds' ? 'Insufficient Funds' :
                                        'Transaction Failed'}
                        </h3>
                        {onDismiss && (
                            <button
                                onClick={onDismiss}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        )}
                    </div>

                    <p className="text-sm text-gray-300 mt-1">
                        {userMessage}
                    </p>

                    {showDetails && (
                        <div className="mt-3">
                            <button
                                onClick={() => setShowFullDetails(!showFullDetails)}
                                className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                            >
                                {showFullDetails ? 'Hide' : 'Show'} technical details
                            </button>

                            {showFullDetails && (
                                <div className="mt-2 p-2 bg-black/30 rounded text-xs font-mono">
                                    <div className="text-gray-400">Error Code: {parsedError.code}</div>
                                    <div className="text-gray-400">Error Name: {parsedError.name}</div>
                                    {error instanceof Error && error.stack && (
                                        <details className="mt-2">
                                            <summary className="text-gray-500 cursor-pointer">Stack Trace</summary>
                                            <pre className="text-gray-500 mt-1 text-xs overflow-auto max-h-32">
                                                {error.stack}
                                            </pre>
                                        </details>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {(canRetry && onRetry) && (
                        <div className="mt-3">
                            <button
                                onClick={onRetry}
                                className="px-3 py-1 bg-neon-purple/20 border border-neon-purple text-neon-purple rounded text-sm hover:bg-neon-purple/30 transition-colors"
                            >
                                Try Again
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};