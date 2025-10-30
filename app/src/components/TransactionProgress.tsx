'use client';

import React, { FC, useEffect, useState } from 'react';
import { LoadingSpinner } from './LoadingSpinner';

interface TransactionStep {
    id: string;
    label: string;
    status: 'pending' | 'active' | 'completed' | 'error';
}

interface TransactionProgressProps {
    steps: TransactionStep[];

    error?: string | null;
    onRetry?: () => void;
    className?: string;
}

export const TransactionProgress: FC<TransactionProgressProps> = ({
    steps,
    error,
    onRetry,
    className = ''
}) => {
    const [animatedSteps, setAnimatedSteps] = useState(steps);

    useEffect(() => {
        setAnimatedSteps(steps);
    }, [steps]);

    const getStepIcon = (step: TransactionStep) => {
        switch (step.status) {
            case 'completed':
                return (
                    <div className="w-6 h-6 bg-neon-green rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                    </div>
                );
            case 'active':
                return (
                    <div className="w-6 h-6 border-2 border-neon-green rounded-full flex items-center justify-center">
                        <LoadingSpinner size="sm" color="green" />
                    </div>
                );
            case 'error':
                return (
                    <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </div>
                );
            default:
                return (
                    <div className="w-6 h-6 border-2 border-gray-600 rounded-full"></div>
                );
        }
    };

    return (
        <div className={`bg-dark-card border border-dark-border rounded-lg p-4 ${className}`}>
            <div className="space-y-4">
                {animatedSteps.map((step, index) => (
                    <div key={step.id} className="flex items-center space-x-3">
                        {getStepIcon(step)}
                        <div className="flex-1">
                            <div className={`text-sm font-medium ${step.status === 'completed' ? 'text-neon-green' :
                                step.status === 'active' ? 'text-white' :
                                    step.status === 'error' ? 'text-red-400' :
                                        'text-gray-400'
                                }`}>
                                {step.label}
                            </div>
                            {step.status === 'active' && (
                                <div className="text-xs text-gray-500 mt-1">
                                    Processing...
                                </div>
                            )}
                            {step.status === 'error' && error && (
                                <div className="text-xs text-red-400 mt-1">
                                    {error}
                                </div>
                            )}
                        </div>
                        {index < animatedSteps.length - 1 && (
                            <div className={`w-px h-8 ${step.status === 'completed' ? 'bg-neon-green' : 'bg-gray-600'
                                }`} />
                        )}
                    </div>
                ))}
            </div>

            {error && onRetry && (
                <div className="mt-4 pt-4 border-t border-dark-border">
                    <button
                        onClick={onRetry}
                        className="w-full px-4 py-2 bg-neon-purple/20 border border-neon-purple text-neon-purple rounded-lg hover:bg-neon-purple/30 transition-colors text-sm"
                    >
                        Retry Transaction
                    </button>
                </div>
            )}
        </div>
    );
};