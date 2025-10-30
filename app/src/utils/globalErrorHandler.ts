import { logError, parseAnchorError } from './errors';

/**
 * Global error handler for unhandled promise rejections and errors
 */

const errorQueue: unknown[] = [];
let isProcessing = false;

// Process error queue to avoid spam
const processErrorQueue = () => {
  if (isProcessing || errorQueue.length === 0) return;
  
  isProcessing = true;
  const error = errorQueue.shift();
  
  // Log the error
  logError(error, 'Global Handler');
  
  // Show user-friendly notification (you could integrate with a toast system here)
  const parsedError = parseAnchorError(error);
  
  // Only show critical errors to avoid spam
  if (parsedError.code < 0 || parsedError.name === 'NetworkError') {
    console.warn('Global error caught:', parsedError.message);
    
    // You could dispatch to a global error state or show a toast notification here
    // For now, we'll just log it
  }
  
  // Process next error after a delay
  setTimeout(() => {
    isProcessing = false;
    processErrorQueue();
  }, 1000);
};

// Handle unhandled promise rejections
const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
  event.preventDefault(); // Prevent default browser behavior
  
  errorQueue.push(event.reason);
  processErrorQueue();
};

// Handle general errors
const handleError = (event: ErrorEvent) => {
  errorQueue.push(event.error);
  processErrorQueue();
};

// Initialize global error handling
export const initializeGlobalErrorHandler = () => {
  if (typeof window !== 'undefined') {
    // Remove existing listeners to avoid duplicates
    window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    window.removeEventListener('error', handleError);
    
    // Add new listeners
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);
    
    console.log('Global error handler initialized');
  }
};

// Cleanup function
export const cleanupGlobalErrorHandler = () => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    window.removeEventListener('error', handleError);
    
    console.log('Global error handler cleaned up');
  }
};

// Manual error reporting function
export const reportError = (error: unknown, context?: string) => {
  logError(error, context || 'Manual Report');
  errorQueue.push(error);
  processErrorQueue();
};