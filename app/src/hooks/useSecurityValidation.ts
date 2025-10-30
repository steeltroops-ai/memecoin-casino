import { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import { Pool } from '../types/memecoin_casino';

interface SecurityValidationProps {
  pool: Pool;
  tokenBalance: number;
  isReady: boolean;
  connected: boolean;
}

interface RateLimitState {
  lastBetTime: number;
  betCount: number;
  windowStart: number;
}

interface SecurityValidationResult {
  isValid: boolean;
  error: string | null;
  warnings: string[];
}

interface InputSanitizationResult {
  sanitized: string;
  isValid: boolean;
  error?: string;
}

// Security constants
const MAX_BET_PERCENTAGE = 0.01; // 1% of pool liquidity
const RATE_LIMIT_WINDOW = 60000; // 1 minute in milliseconds
const MAX_BETS_PER_WINDOW = 10; // Maximum bets per minute
const MIN_BET_INTERVAL = 2000; // Minimum 2 seconds between bets
const MAX_INPUT_LENGTH = 50; // Maximum input length for strings
const DECIMAL_PLACES_LIMIT = 9; // Maximum decimal places for amounts

/**
 * Hook for comprehensive security validation and risk management
 */
export const useSecurityValidation = ({ 
  pool, 
  tokenBalance, 
  isReady, 
  connected 
}: SecurityValidationProps) => {
  const rateLimitRef = useRef<RateLimitState>({
    lastBetTime: 0,
    betCount: 0,
    windowStart: Date.now()
  });

  const [securityWarnings, setSecurityWarnings] = useState<string[]>([]);

  // Memoize frequently used calculations
  const maxBetAmount = useMemo(() => {
    return pool ? (pool.totalLiquidity * MAX_BET_PERCENTAGE) / 1e9 : 0;
  }, [pool?.totalLiquidity]);

  const userBalanceTokens = useMemo(() => {
    return tokenBalance / 1e9;
  }, [tokenBalance]);

  // Reset rate limiting window when needed
  useEffect(() => {
    const now = Date.now();
    const state = rateLimitRef.current;
    
    if (now - state.windowStart > RATE_LIMIT_WINDOW) {
      rateLimitRef.current = {
        lastBetTime: state.lastBetTime,
        betCount: 0,
        windowStart: now
      };
    }
  }, []);

  /**
   * Sanitize and validate numeric input (bet amounts)
   */
  const sanitizeNumericInput = useCallback((input: string): InputSanitizationResult => {
    if (!input || input.trim() === '') {
      return { sanitized: '', isValid: true };
    }

    // Remove any non-numeric characters except decimal point
    let sanitized = input.replace(/[^0-9.]/g, '');
    
    // Ensure only one decimal point
    const decimalCount = (sanitized.match(/\./g) || []).length;
    if (decimalCount > 1) {
      const parts = sanitized.split('.');
      sanitized = parts[0] + '.' + parts.slice(1).join('');
    }

    // Limit decimal places
    if (sanitized.includes('.')) {
      const [integer, decimal] = sanitized.split('.');
      if (decimal && decimal.length > DECIMAL_PLACES_LIMIT) {
        sanitized = `${integer}.${decimal.substring(0, DECIMAL_PLACES_LIMIT)}`;
      }
    }

    // Check for valid number format
    if (sanitized && !/^\d*\.?\d*$/.test(sanitized)) {
      return {
        sanitized: '',
        isValid: false,
        error: 'Invalid number format'
      };
    }

    // Check for reasonable limits
    const numValue = parseFloat(sanitized);
    if (sanitized && (isNaN(numValue) || numValue < 0)) {
      return {
        sanitized: '',
        isValid: false,
        error: 'Amount must be a positive number'
      };
    }

    // Check for extremely large numbers
    if (numValue > Number.MAX_SAFE_INTEGER / 1e9) {
      return {
        sanitized: '',
        isValid: false,
        error: 'Amount too large'
      };
    }

    return { sanitized, isValid: true };
  }, []);

  /**
   * Sanitize string input (general text inputs)
   */
  const sanitizeStringInput = useCallback((input: string): InputSanitizationResult => {
    if (!input) {
      return { sanitized: '', isValid: true };
    }

    // Trim whitespace
    let sanitized = input.trim();

    // Check length limits
    if (sanitized.length > MAX_INPUT_LENGTH) {
      return {
        sanitized: sanitized.substring(0, MAX_INPUT_LENGTH),
        isValid: false,
        error: `Input too long (max ${MAX_INPUT_LENGTH} characters)`
      };
    }

    // Remove potentially dangerous characters
    sanitized = sanitized.replace(/[<>\"'&]/g, '');

    // Check for suspicious patterns
    const suspiciousPatterns = [
      /javascript:/i,
      /data:/i,
      /vbscript:/i,
      /<script/i,
      /on\w+=/i
    ];

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(sanitized)) {
        return {
          sanitized: '',
          isValid: false,
          error: 'Invalid characters detected'
        };
      }
    }

    return { sanitized, isValid: true };
  }, []);

  /**
   * Validate PublicKey input
   */
  const validatePublicKey = useCallback((keyString: string): boolean => {
    if (!keyString || keyString.trim() === '') {
      return false;
    }

    try {
      new PublicKey(keyString.trim());
      return true;
    } catch {
      return false;
    }
  }, []);

  /**
   * Check rate limiting for bet placement
   */
  const checkRateLimit = useCallback((): SecurityValidationResult => {
    const now = Date.now();
    const state = rateLimitRef.current;

    // Check minimum interval between bets
    if (now - state.lastBetTime < MIN_BET_INTERVAL) {
      const waitTime = Math.ceil((MIN_BET_INTERVAL - (now - state.lastBetTime)) / 1000);
      return {
        isValid: false,
        error: `Please wait ${waitTime} seconds before placing another bet`,
        warnings: []
      };
    }

    // Check bets per window limit
    if (state.betCount >= MAX_BETS_PER_WINDOW) {
      const resetTime = Math.ceil((RATE_LIMIT_WINDOW - (now - state.windowStart)) / 1000);
      return {
        isValid: false,
        error: `Rate limit exceeded. Try again in ${resetTime} seconds`,
        warnings: []
      };
    }

    // Generate warnings for approaching limits
    const warnings: string[] = [];
    if (state.betCount >= MAX_BETS_PER_WINDOW * 0.8) {
      warnings.push('Approaching rate limit - slow down betting frequency');
    }

    return {
      isValid: true,
      error: null,
      warnings
    };
  }, []);

  /**
   * Record a bet attempt for rate limiting
   */
  const recordBetAttempt = useCallback(() => {
    const now = Date.now();
    const state = rateLimitRef.current;

    // Reset window if needed
    if (now - state.windowStart > RATE_LIMIT_WINDOW) {
      rateLimitRef.current = {
        lastBetTime: now,
        betCount: 1,
        windowStart: now
      };
    } else {
      rateLimitRef.current = {
        lastBetTime: now,
        betCount: state.betCount + 1,
        windowStart: state.windowStart
      };
    }
  }, []);

  /**
   * Validate bet amount against pool liquidity and user balance
   */
  const validateBetAmount = useCallback((betAmount: string): SecurityValidationResult => {
    const warnings: string[] = [];

    // Basic connection and readiness checks
    if (!connected) {
      return {
        isValid: false,
        error: 'Wallet not connected',
        warnings: []
      };
    }

    if (!isReady) {
      return {
        isValid: false,
        error: 'System not ready',
        warnings: []
      };
    }

    // Validate pool exists and has required properties
    if (!pool || typeof pool.totalLiquidity !== 'number' || pool.totalLiquidity <= 0) {
      return {
        isValid: false,
        error: 'Invalid pool configuration',
        warnings: []
      };
    }

    // Sanitize input
    const sanitizationResult = sanitizeNumericInput(betAmount);
    if (!sanitizationResult.isValid) {
      return {
        isValid: false,
        error: sanitizationResult.error || 'Invalid bet amount',
        warnings: []
      };
    }

    const sanitizedAmount = sanitizationResult.sanitized;
    if (!sanitizedAmount || parseFloat(sanitizedAmount) <= 0) {
      return {
        isValid: false,
        error: 'Enter a valid bet amount',
        warnings: []
      };
    }

    const amount = parseFloat(sanitizedAmount);

    // Check user balance
    if (amount > userBalanceTokens) {
      return {
        isValid: false,
        error: `Insufficient balance. You have ${userBalanceTokens.toFixed(4)} tokens`,
        warnings: []
      };
    }

    // Check maximum bet size (1% of pool)
    if (amount > maxBetAmount) {
      return {
        isValid: false,
        error: `Bet exceeds maximum allowed (${maxBetAmount.toFixed(4)} tokens)`,
        warnings: []
      };
    }

    // Generate warnings for large bets
    if (amount > maxBetAmount * 0.5) {
      warnings.push('Large bet size - consider smaller amounts');
    }

    if (amount > userBalanceTokens * 0.5) {
      warnings.push('Betting more than 50% of your balance');
    }

    // Check pool liquidity health
    const poolLiquidityTokens = pool.totalLiquidity / 1e9;
    if (poolLiquidityTokens < amount * 10) {
      warnings.push('Pool has low liquidity relative to bet size');
    }

    return {
      isValid: true,
      error: null,
      warnings
    };
  }, [connected, isReady, pool, userBalanceTokens, maxBetAmount, sanitizeNumericInput]);

  /**
   * Comprehensive security validation for bet placement
   */
  const validateBetSecurity = useCallback((
    betAmount: string,
    additionalValidation?: () => string | null
  ): SecurityValidationResult => {
    // Check rate limiting first
    const rateLimitResult = checkRateLimit();
    if (!rateLimitResult.isValid) {
      return rateLimitResult;
    }

    // Validate bet amount
    const amountResult = validateBetAmount(betAmount);
    if (!amountResult.isValid) {
      return amountResult;
    }

    // Run additional game-specific validation
    if (additionalValidation) {
      const additionalError = additionalValidation();
      if (additionalError) {
        return {
          isValid: false,
          error: additionalError,
          warnings: []
        };
      }
    }

    // Combine all warnings
    const allWarnings = [
      ...rateLimitResult.warnings,
      ...amountResult.warnings,
      ...securityWarnings
    ];

    return {
      isValid: true,
      error: null,
      warnings: allWarnings
    };
  }, [checkRateLimit, validateBetAmount, securityWarnings]);

  /**
   * Validate transaction signing parameters
   */
  const validateTransactionSigning = useCallback((
    poolAddress: PublicKey,
    amount: number,
    userPublicKey: PublicKey | null
  ): SecurityValidationResult => {
    if (!userPublicKey) {
      return {
        isValid: false,
        error: 'User wallet not connected',
        warnings: []
      };
    }

    // Validate pool address
    if (!poolAddress || poolAddress.equals(PublicKey.default)) {
      return {
        isValid: false,
        error: 'Invalid pool address',
        warnings: []
      };
    }

    // Validate amount
    if (!amount || amount <= 0 || !Number.isFinite(amount)) {
      return {
        isValid: false,
        error: 'Invalid transaction amount',
        warnings: []
      };
    }

    // Check for reasonable amount limits
    if (amount > Number.MAX_SAFE_INTEGER) {
      return {
        isValid: false,
        error: 'Transaction amount too large',
        warnings: []
      };
    }

    const warnings: string[] = [];

    // Warn about large transactions
    if (amount > 1000 * 1e9) { // More than 1000 tokens
      warnings.push('Large transaction amount - please verify');
    }

    return {
      isValid: true,
      error: null,
      warnings
    };
  }, []);

  /**
   * Add a security warning with optional logging
   */
  const addSecurityWarning = useCallback((warning: string, logLevel: 'info' | 'warn' | 'error' = 'warn') => {
    // Log security events for monitoring
    if (logLevel === 'error') {
      console.error('[Security]', warning);
    } else if (logLevel === 'warn') {
      console.warn('[Security]', warning);
    } else {
      console.info('[Security]', warning);
    }

    setSecurityWarnings(prev => {
      if (!prev.includes(warning)) {
        return [...prev, warning];
      }
      return prev;
    });
  }, []);

  /**
   * Clear security warnings
   */
  const clearSecurityWarnings = useCallback(() => {
    setSecurityWarnings([]);
  }, []);

  return {
    // Input sanitization
    sanitizeNumericInput,
    sanitizeStringInput,
    validatePublicKey,
    
    // Rate limiting
    checkRateLimit,
    recordBetAttempt,
    
    // Bet validation
    validateBetAmount,
    validateBetSecurity,
    
    // Transaction validation
    validateTransactionSigning,
    
    // Security warnings
    securityWarnings,
    addSecurityWarning,
    clearSecurityWarnings,
    
    // Constants for external use
    MAX_BET_PERCENTAGE,
    MAX_BETS_PER_WINDOW,
    MIN_BET_INTERVAL
  };
};