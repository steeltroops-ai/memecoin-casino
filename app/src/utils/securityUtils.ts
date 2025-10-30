import { PublicKey } from '@solana/web3.js';

/**
 * Security utility functions for additional validation and protection
 */

// Known malicious addresses (example - in production this would be a more comprehensive list)
const BLACKLISTED_ADDRESSES = new Set([
  // Add known malicious addresses here
]);

// Trusted program IDs
const TRUSTED_PROGRAMS = new Set([
  'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', // SPL Token Program
  'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL', // Associated Token Program
  '11111111111111111111111111111111', // System Program
]);

/**
 * Check if an address is blacklisted
 */
export const isBlacklistedAddress = (address: string | PublicKey): boolean => {
  const addressString = typeof address === 'string' ? address : address.toString();
  return BLACKLISTED_ADDRESSES.has(addressString);
};

/**
 * Check if a program ID is trusted
 */
export const isTrustedProgram = (programId: string | PublicKey): boolean => {
  const programIdString = typeof programId === 'string' ? programId : programId.toString();
  return TRUSTED_PROGRAMS.has(programIdString);
};

/**
 * Validate transaction parameters for security
 */
export interface TransactionSecurityCheck {
  isSecure: boolean;
  warnings: string[];
  errors: string[];
}

export const validateTransactionSecurity = (params: {
  programId?: PublicKey;
  accounts?: PublicKey[];
  amount?: number;
  userPublicKey?: PublicKey;
}): TransactionSecurityCheck => {
  const warnings: string[] = [];
  const errors: string[] = [];

  // Check program ID
  if (params.programId) {
    if (isBlacklistedAddress(params.programId)) {
      errors.push('Attempting to interact with blacklisted program');
    }
    
    if (!isTrustedProgram(params.programId)) {
      warnings.push('Interacting with untrusted program');
    }
  }

  // Check accounts
  if (params.accounts) {
    for (const account of params.accounts) {
      if (isBlacklistedAddress(account)) {
        errors.push(`Blacklisted account detected: ${account.toString().slice(0, 8)}...`);
      }
    }
  }

  // Check amount limits
  if (params.amount !== undefined) {
    if (params.amount <= 0) {
      errors.push('Invalid transaction amount');
    }
    
    if (params.amount > 1000 * 1e9) { // More than 1000 tokens
      warnings.push('Large transaction amount detected');
    }
  }

  // Check user public key
  if (params.userPublicKey) {
    if (isBlacklistedAddress(params.userPublicKey)) {
      errors.push('User wallet is blacklisted');
    }
  }

  return {
    isSecure: errors.length === 0,
    warnings,
    errors
  };
};

/**
 * Generate a secure random string for nonces or IDs
 */
export const generateSecureId = (length: number = 16): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  // Use crypto.getRandomValues if available, fallback to Math.random
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint8Array(length);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      result += chars[array[i] % chars.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  
  return result;
};

/**
 * Validate input against common injection patterns
 */
export const validateInputSecurity = (input: string): {
  isSecure: boolean;
  issues: string[];
} => {
  const issues: string[] = [];
  
  // Check for script injection
  if (/<script|javascript:|data:|vbscript:/i.test(input)) {
    issues.push('Potential script injection detected');
  }
  
  // Check for SQL injection patterns
  if (/('|(\\')|(;|\\;)|(\\|)|(\\\\))/i.test(input)) {
    issues.push('Potential SQL injection pattern detected');
  }
  
  // Check for excessive length
  if (input.length > 1000) {
    issues.push('Input exceeds maximum length');
  }
  
  // Check for null bytes
  if (input.includes('\0')) {
    issues.push('Null byte detected in input');
  }
  
  return {
    isSecure: issues.length === 0,
    issues
  };
};

/**
 * Rate limiting utility
 */
export class RateLimiter {
  private attempts: Map<string, number[]> = new Map();
  
  constructor(
    private maxAttempts: number = 10,
    private windowMs: number = 60000 // 1 minute
  ) {}
  
  /**
   * Check if an identifier is rate limited
   */
  isRateLimited(identifier: string): boolean {
    const now = Date.now();
    const attempts = this.attempts.get(identifier) || [];
    
    // Remove old attempts outside the window
    const validAttempts = attempts.filter(time => now - time < this.windowMs);
    
    // Update the attempts list
    this.attempts.set(identifier, validAttempts);
    
    return validAttempts.length >= this.maxAttempts;
  }
  
  /**
   * Record an attempt
   */
  recordAttempt(identifier: string): void {
    const now = Date.now();
    const attempts = this.attempts.get(identifier) || [];
    attempts.push(now);
    this.attempts.set(identifier, attempts);
  }
  
  /**
   * Get remaining attempts
   */
  getRemainingAttempts(identifier: string): number {
    const now = Date.now();
    const attempts = this.attempts.get(identifier) || [];
    const validAttempts = attempts.filter(time => now - time < this.windowMs);
    return Math.max(0, this.maxAttempts - validAttempts.length);
  }
  
  /**
   * Get time until reset
   */
  getTimeUntilReset(identifier: string): number {
    const attempts = this.attempts.get(identifier) || [];
    if (attempts.length === 0) return 0;
    
    const oldestAttempt = Math.min(...attempts);
    const resetTime = oldestAttempt + this.windowMs;
    return Math.max(0, resetTime - Date.now());
  }
}

/**
 * Browser security checks
 */
export const performBrowserSecurityChecks = (): {
  isSecure: boolean;
  checks: Array<{ name: string; passed: boolean; message?: string }>;
} => {
  const checks: Array<{ name: string; passed: boolean; message?: string }> = [];
  
  // Check HTTPS
  const isHTTPS = typeof window !== 'undefined' && window.location.protocol === 'https:';
  checks.push({
    name: 'HTTPS Connection',
    passed: isHTTPS,
    message: isHTTPS ? undefined : 'Not using secure HTTPS connection'
  });
  
  // Check for Web Crypto API
  const hasCrypto = typeof window !== 'undefined' && !!window.crypto;
  checks.push({
    name: 'Web Crypto API',
    passed: hasCrypto,
    message: hasCrypto ? undefined : 'Web Crypto API not available'
  });
  
  // Check for local storage
  const hasLocalStorage = typeof window !== 'undefined' && !!window.localStorage;
  checks.push({
    name: 'Local Storage',
    passed: hasLocalStorage,
    message: hasLocalStorage ? undefined : 'Local storage not available'
  });
  
  // Check for secure context
  const isSecureContext = typeof window !== 'undefined' && window.isSecureContext;
  checks.push({
    name: 'Secure Context',
    passed: isSecureContext,
    message: isSecureContext ? undefined : 'Not running in secure context'
  });
  
  const passedChecks = checks.filter(check => check.passed).length;
  const isSecure = passedChecks >= checks.length * 0.75; // At least 75% of checks must pass
  
  return { isSecure, checks };
};

/**
 * Wallet security validation
 */
export const validateWalletSecurity = (walletName?: string): {
  isTrusted: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  warnings: string[];
} => {
  const warnings: string[] = [];
  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  
  if (!walletName) {
    warnings.push('Unknown wallet adapter');
    riskLevel = 'high';
    return { isTrusted: false, riskLevel, warnings };
  }
  
  // List of trusted wallets
  const trustedWallets = [
    'phantom',
    'solflare',
    'backpack',
    'glow',
    'slope',
    'sollet',
    'mathwallet',
    'coin98'
  ];
  
  const walletLower = walletName.toLowerCase();
  const isTrusted = trustedWallets.some(trusted => walletLower.includes(trusted));
  
  if (!isTrusted) {
    warnings.push(`Untrusted wallet: ${walletName}`);
    riskLevel = 'medium';
  }
  
  // Additional checks for specific wallets
  if (walletLower.includes('phantom') || walletLower.includes('solflare')) {
    riskLevel = 'low'; // These are highly trusted
  }
  
  return { isTrusted, riskLevel, warnings };
};