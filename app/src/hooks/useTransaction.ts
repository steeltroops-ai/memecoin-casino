import { useState, useCallback } from 'react';
import { Transaction } from '@solana/web3.js';
import { useWallet } from './useWallet';
import { useNetworkStatus } from './useNetworkStatus';
import { retryWithBackoff, parseAnchorError, isRetryableError, logError } from '../utils/errors';

interface TransactionStep {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

interface TransactionState {
  isLoading: boolean;
  error: unknown | null;
  steps: TransactionStep[];
  currentStep: string | null;
  txSignature: string | null;
  retryCount: number;
}

interface UseTransactionReturn extends TransactionState {
  executeTransaction: (
    transaction: Transaction,
    description?: string,
    customSteps?: TransactionStep[]
  ) => Promise<string>;
  retry: () => Promise<void>;
  reset: () => void;
}

const DEFAULT_STEPS: TransactionStep[] = [
  { id: 'prepare', label: 'Preparing transaction', status: 'pending' },
  { id: 'sign', label: 'Waiting for signature', status: 'pending' },
  { id: 'send', label: 'Sending to network', status: 'pending' },
  { id: 'confirm', label: 'Confirming transaction', status: 'pending' },
];

/**
 * Hook for handling transactions with comprehensive error handling and retry logic
 */
export const useTransaction = (): UseTransactionReturn => {
  const { signAndSendTransactionWithRetry } = useWallet();
  const { isConnected } = useNetworkStatus();
  
  const [state, setState] = useState<TransactionState>({
    isLoading: false,
    error: null,
    steps: DEFAULT_STEPS,
    currentStep: null,
    txSignature: null,
    retryCount: 0,
  });

  const [lastTransaction, setLastTransaction] = useState<{
    transaction: Transaction;
    description?: string;
    customSteps?: TransactionStep[];
  } | null>(null);

  const updateStep = useCallback((stepId: string, status: TransactionStep['status']) => {
    setState(prev => ({
      ...prev,
      steps: prev.steps.map(step => 
        step.id === stepId ? { ...step, status } : step
      ),
      currentStep: status === 'active' ? stepId : prev.currentStep,
    }));
  }, []);

  const executeTransaction = useCallback(async (
    transaction: Transaction,
    description?: string,
    customSteps?: TransactionStep[]
  ): Promise<string> => {
    // Store transaction for retry
    setLastTransaction({ transaction, description, customSteps });
    
    const steps = customSteps || DEFAULT_STEPS;
    
    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
      steps: steps.map(step => ({ ...step, status: 'pending' as const })),
      currentStep: null,
      txSignature: null,
    }));

    try {
      // Check network connectivity
      if (!isConnected) {
        throw new Error('No network connection. Please check your internet connection.');
      }

      // Step 1: Prepare transaction
      updateStep('prepare', 'active');
      await new Promise(resolve => setTimeout(resolve, 500)); // Brief delay for UX
      updateStep('prepare', 'completed');

      // Step 2: Sign and send transaction with retry logic
      updateStep('sign', 'active');
      
      const signature = await retryWithBackoff(
        async () => {
          updateStep('send', 'active');
          const sig = await signAndSendTransactionWithRetry(transaction);
          updateStep('send', 'completed');
          return sig;
        },
        3, // max retries
        1000 // base delay
      );

      updateStep('sign', 'completed');
      updateStep('confirm', 'active');

      // Brief delay to show confirmation step
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateStep('confirm', 'completed');

      setState(prev => ({
        ...prev,
        isLoading: false,
        txSignature: signature,
        currentStep: null,
      }));

      return signature;

    } catch (error: unknown) {
      logError(error, `Transaction: ${description || 'Unknown'}`);
      
      const parsedError = parseAnchorError(error);
      
      // Update the current step to error
      if (state.currentStep) {
        updateStep(state.currentStep, 'error');
      }

      setState(prev => ({
        ...prev,
        isLoading: false,
        error: parsedError,
        currentStep: null,
        retryCount: prev.retryCount + 1,
      }));

      throw parsedError;
    }
  }, [signAndSendTransactionWithRetry, isConnected, updateStep, state.currentStep]);

  const retry = useCallback(async (): Promise<void> => {
    if (!lastTransaction) {
      throw new Error('No transaction to retry');
    }

    if (!isRetryableError(state.error)) {
      throw new Error('This error cannot be retried');
    }

    await executeTransaction(
      lastTransaction.transaction,
      lastTransaction.description,
      lastTransaction.customSteps
    );
  }, [lastTransaction, state.error, executeTransaction]);

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      error: null,
      steps: DEFAULT_STEPS,
      currentStep: null,
      txSignature: null,
      retryCount: 0,
    });
    setLastTransaction(null);
  }, []);

  return {
    ...state,
    executeTransaction,
    retry,
    reset,
  };
};