'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { logError } from '../utils/errors';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showReload?: boolean;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  retryCount: number;
}

export class ErrorBoundary extends Component<Props, State> {
  private retryTimeoutId: NodeJS.Timeout | null = null;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error for debugging
    logError(error, 'ErrorBoundary');
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Store error info for display
    this.setState({ errorInfo });

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

    // Auto-retry for certain types of errors (max 2 times)
    if (this.state.retryCount < 2 && this.isRetryableError(error)) {
      this.scheduleRetry();
    }
  }

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  private isRetryableError(error: Error): boolean {
    // Retry for network-related errors or chunk loading failures
    return error.message.includes('Loading chunk') ||
      error.message.includes('Network') ||
      error.message.includes('fetch');
  }

  private scheduleRetry = () => {
    // Exponential backoff: 1s, 2s, 4s
    const delay = Math.pow(2, this.state.retryCount) * 1000;

    this.retryTimeoutId = setTimeout(() => {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        errorInfo: undefined,
        retryCount: prevState.retryCount + 1
      }));
    }, delay);
  };

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      retryCount: 0
    });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isChunkError = this.state.error?.message.includes('Loading chunk');
      const isNetworkError = this.state.error?.message.includes('Network') ||
        this.state.error?.message.includes('fetch');

      return (
        <div className="card max-w-md mx-auto mt-8">
          <div className="text-center mb-6">
            <div className="text-4xl mb-4">
              {isChunkError ? '📦' : isNetworkError ? '🌐' : '⚠️'}
            </div>
            <h2 className="text-xl font-semibold mb-2 text-red-400">
              {isChunkError ? 'Loading Error' :
                isNetworkError ? 'Connection Error' :
                  'Something went wrong'}
            </h2>
            <p className="text-gray-400 mb-4">
              {isChunkError ?
                'Failed to load application resources. This usually happens after an update.' :
                isNetworkError ?
                  'Unable to connect to the network. Please check your connection.' :
                  'An unexpected error occurred while loading this component.'
              }
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={this.handleRetry}
              className="w-full neon-button"
            >
              Try Again
            </button>

            {(isChunkError || this.props.showReload) && (
              <button
                onClick={this.handleReload}
                className="w-full purple-button"
              >
                Reload Page
              </button>
            )}
          </div>

          {this.state.error && (
            <details className="mt-6">
              <summary className="text-sm text-gray-500 cursor-pointer hover:text-gray-400 transition-colors">
                Technical Details
              </summary>
              <div className="mt-3 p-3 bg-black/30 rounded text-xs">
                <div className="text-red-400 font-mono mb-2">
                  {this.state.error.name}: {this.state.error.message}
                </div>
                {this.state.errorInfo?.componentStack && (
                  <div className="text-gray-500 font-mono">
                    <div className="font-semibold mb-1">Component Stack:</div>
                    <pre className="overflow-auto max-h-32 text-xs">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </div>
                )}
              </div>
            </details>
          )}

          {this.state.retryCount > 0 && (
            <div className="mt-4 text-xs text-gray-500 text-center">
              Retry attempt: {this.state.retryCount}/2
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}