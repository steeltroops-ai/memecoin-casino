import { AnchorError } from '@coral-xyz/anchor';

/**
 * Error handling utilities for Anchor program interactions
 */

export interface CasinoError {
  code: number;
  name: string;
  message: string;
}

/**
 * Casino-specific error codes from the program
 */
export const CASINO_ERROR_CODES = {
  InsufficientLiquidity: 6000,
  BetTooLarge: 6001,
  InvalidGameData: 6002,
  BetAlreadyResolved: 6003,
  SlotNotReached: 6004,
  UnauthorizedPoolAccess: 6005,
  InsufficientDeposit: 6006,
  InvalidDiceTarget: 6007,
  InvalidRouletteNumber: 6008,
  ActiveBetsExist: 6009,
  InvalidHouseEdge: 6010,
  ZeroBetAmount: 6011,
  PoolCapacityExceeded: 6012,
} as const;

/**
 * User-friendly error messages
 */
export const ERROR_MESSAGES = {
  [CASINO_ERROR_CODES.InsufficientLiquidity]: 'The pool does not have enough liquidity for this bet. Try a smaller amount.',
  [CASINO_ERROR_CODES.BetTooLarge]: 'Bet amount is too large. Maximum bet is 1% of pool liquidity.',
  [CASINO_ERROR_CODES.InvalidGameData]: 'Invalid game parameters. Please check your bet selection.',
  [CASINO_ERROR_CODES.BetAlreadyResolved]: 'This bet has already been resolved.',
  [CASINO_ERROR_CODES.SlotNotReached]: 'Cannot resolve bet yet. Please wait for the committed slot to be reached.',
  [CASINO_ERROR_CODES.UnauthorizedPoolAccess]: 'You are not authorized to perform this action on this pool.',
  [CASINO_ERROR_CODES.InsufficientDeposit]: 'Minimum deposit requirement not met. Please deposit at least 100 tokens.',
  [CASINO_ERROR_CODES.InvalidDiceTarget]: 'Invalid dice target. Must be between 2 and 12.',
  [CASINO_ERROR_CODES.InvalidRouletteNumber]: 'Invalid roulette number. Must be between 0 and 36.',
  [CASINO_ERROR_CODES.ActiveBetsExist]: 'Cannot withdraw full amount while there are active bets in the pool.',
  [CASINO_ERROR_CODES.InvalidHouseEdge]: 'House edge must be between 2% and 5%.',
  [CASINO_ERROR_CODES.ZeroBetAmount]: 'Bet amount must be greater than zero.',
  [CASINO_ERROR_CODES.PoolCapacityExceeded]: 'Pool has reached maximum capacity.',
} as const;

/**
 * Parse Anchor error and return user-friendly message
 */
export function parseAnchorError(error: any): CasinoError {
  if (error instanceof AnchorError) {
    const errorCode = error.error.errorCode.number;
    const errorName = error.error.errorCode.code;
    
    return {
      code: errorCode,
      name: errorName,
      message: ERROR_MESSAGES[errorCode as keyof typeof ERROR_MESSAGES] || error.error.errorMessage || 'An unknown error occurred.',
    };
  }
  
  // Handle other types of errors
  if (error?.message) {
    // Check for common Solana/wallet errors
    if (error.message.includes('User rejected')) {
      return {
        code: -1,
        name: 'UserRejected',
        message: 'Transaction was rejected by the user.',
      };
    }
    
    if (error.message.includes('insufficient funds')) {
      return {
        code: -2,
        name: 'InsufficientFunds',
        message: 'Insufficient funds to complete the transaction.',
      };
    }
    
    if (error.message.includes('blockhash not found')) {
      return {
        code: -3,
        name: 'BlockhashNotFound',
        message: 'Transaction expired. Please try again.',
      };
    }
    
    if (error.message.includes('Network request failed')) {
      return {
        code: -4,
        name: 'NetworkError',
        message: 'Network error. Please check your connection and try again.',
      };
    }
  }
  
  return {
    code: -999,
    name: 'UnknownError',
    message: error?.message || 'An unexpected error occurred. Please try again.',
  };
}

/**
 * Retry function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Don't retry user rejections or certain errors
      const parsedError = parseAnchorError(error);
      if (parsedError.name === 'UserRejected' || parsedError.code >= 6000) {
        throw error;
      }
      
      if (attempt < maxRetries) {
        const delay = baseDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

/**
 * Check if error is retryable
 */
export function isRetryableError(error: any): boolean {
  const parsedError = parseAnchorError(error);
  
  // Don't retry user rejections or program errors
  if (parsedError.name === 'UserRejected' || parsedError.code >= 6000) {
    return false;
  }
  
  // Retry network errors and timeouts
  return parsedError.name === 'NetworkError' || 
         parsedError.name === 'BlockhashNotFound' ||
         parsedError.code === -3 ||
         parsedError.code === -4;
}

/**
 * Format error for display to user
 */
export function formatErrorMessage(error: any): string {
  const parsedError = parseAnchorError(error);
  return parsedError.message;
}

/**
 * Log error for debugging
 */
export function logError(error: any, context: string): void {
  const parsedError = parseAnchorError(error);
  console.error(`[${context}] Error:`, {
    code: parsedError.code,
    name: parsedError.name,
    message: parsedError.message,
    originalError: error,
  });
}