import { useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Pool } from '../types/memecoin_casino';
import { useSecurityValidation } from './useSecurityValidation';

interface UseBetValidationProps {
  pool: Pool;
  tokenBalance: number;
  isReady: boolean;
}

interface BetValidationResult {
  isValid: boolean;
  error: string | null;
  warnings?: string[];
}

export const useBetValidation = ({ pool, tokenBalance, isReady }: UseBetValidationProps) => {
  const { connected } = useWallet();
  const { validateBetSecurity, recordBetAttempt } = useSecurityValidation({
    pool,
    tokenBalance,
    isReady,
    connected
  });

  const validateBet = useCallback((
    betAmount: string,
    additionalValidation?: () => string | null
  ): BetValidationResult => {
    // Use the enhanced security validation
    const securityResult = validateBetSecurity(betAmount, additionalValidation);
    
    return {
      isValid: securityResult.isValid,
      error: securityResult.error,
      warnings: securityResult.warnings
    };
  }, [validateBetSecurity]);

  const validateAndRecordBet = useCallback((
    betAmount: string,
    additionalValidation?: () => string | null
  ): BetValidationResult => {
    const result = validateBet(betAmount, additionalValidation);
    
    // Record the bet attempt for rate limiting if validation passes
    if (result.isValid) {
      recordBetAttempt();
    }
    
    return result;
  }, [validateBet, recordBetAttempt]);

  return { 
    validateBet,
    validateAndRecordBet,
    recordBetAttempt
  };
};