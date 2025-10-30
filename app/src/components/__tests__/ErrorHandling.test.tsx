import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ErrorDisplay } from '../ErrorDisplay';
import { TransactionProgress } from '../TransactionProgress';

// Mock the error utilities
jest.mock('../../utils/errors', () => ({
    parseAnchorError: jest.fn((error) => ({
        code: -1,
        name: 'TestError',
        message: error?.message || 'Test error message'
    })),
    isRetryableError: jest.fn(() => true),
    formatErrorMessage: jest.fn((error) => error?.message || 'Test error message')
}));

describe('Error Handling Components', () => {
    describe('ErrorDisplay', () => {
        it('renders error message correctly', () => {
            const testError = new Error('Test error message');

            render(
                <ErrorDisplay
                    error={testError}
                    showDetails={true}
                />
            );

            expect(screen.getByText('Transaction Failed')).toBeInTheDocument();
            expect(screen.getByText('Test error message')).toBeInTheDocument();
        });

        it('calls onRetry when retry button is clicked', () => {
            const testError = new Error('Test error message');
            const onRetry = jest.fn();

            render(
                <ErrorDisplay
                    error={testError}
                    onRetry={onRetry}
                    showDetails={true}
                />
            );

            const retryButton = screen.getByText('Try Again');
            fireEvent.click(retryButton);

            expect(onRetry).toHaveBeenCalledTimes(1);
        });

        it('calls onDismiss when dismiss button is clicked', () => {
            const testError = new Error('Test error message');
            const onDismiss = jest.fn();

            render(
                <ErrorDisplay
                    error={testError}
                    onDismiss={onDismiss}
                    showDetails={true}
                />
            );

            const dismissButton = screen.getByRole('button', { name: '' });
            fireEvent.click(dismissButton);

            expect(onDismiss).toHaveBeenCalledTimes(1);
        });
    });

    describe('TransactionProgress', () => {
        it('renders transaction steps correctly', () => {
            const steps = [
                { id: 'step1', label: 'Step 1', status: 'completed' as const },
                { id: 'step2', label: 'Step 2', status: 'active' as const },
                { id: 'step3', label: 'Step 3', status: 'pending' as const },
            ];

            render(
                <TransactionProgress
                    steps={steps}
                />
            );

            expect(screen.getByText('Step 1')).toBeInTheDocument();
            expect(screen.getByText('Step 2')).toBeInTheDocument();
            expect(screen.getByText('Step 3')).toBeInTheDocument();
        });

        it('shows retry button when error is present and onRetry is provided', () => {
            const steps = [
                { id: 'step1', label: 'Step 1', status: 'error' as const },
            ];
            const onRetry = jest.fn();

            render(
                <TransactionProgress
                    steps={steps}
                    error="Test error"
                    onRetry={onRetry}
                />
            );

            const retryButton = screen.getByText('Retry Transaction');
            fireEvent.click(retryButton);

            expect(onRetry).toHaveBeenCalledTimes(1);
        });
    });
});