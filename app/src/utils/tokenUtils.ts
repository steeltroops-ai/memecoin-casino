import { PublicKey } from '@solana/web3.js';

export interface TokenInfo {
  name: string;
  mint: string;
  decimals: number;
}

// Common SPL tokens for easy selection
export const COMMON_TOKENS: TokenInfo[] = [
  {
    name: 'SOL',
    mint: 'So11111111111111111111111111111111111111112',
    decimals: 9,
  },
  {
    name: 'USDC',
    mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    decimals: 6,
  },
  {
    name: 'USDT',
    mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    decimals: 6,
  },
];

/**
 * Gets token information by mint address
 * @param mintAddress - The token mint address
 * @returns Token information or null if not found
 */
export const getTokenInfo = (mintAddress: string): TokenInfo | null => {
  return COMMON_TOKENS.find(token => token.mint === mintAddress) || null;
};

/**
 * Gets token name by mint address
 * @param mintAddress - The token mint address
 * @returns Token name or 'Unknown'
 */
export const getTokenName = (mintAddress: string): string => {
  const token = getTokenInfo(mintAddress);
  return token?.name || 'Unknown';
};

/**
 * Gets token decimals by mint address
 * @param mintAddress - The token mint address
 * @returns Token decimals or 9 as default
 */
export const getTokenDecimals = (mintAddress: string): number => {
  const token = getTokenInfo(mintAddress);
  return token?.decimals || 9;
};

/**
 * Converts token amount from lamports to human readable format
 * @param amount - Amount in lamports
 * @param decimals - Token decimals
 * @returns Formatted token amount
 */
export const formatTokenAmount = (amount: number, decimals: number = 9): string => {
  const value = amount / Math.pow(10, decimals);
  return value.toFixed(Math.min(4, decimals));
};

/**
 * Converts token amount from human readable to lamports
 * @param amount - Human readable amount
 * @param decimals - Token decimals
 * @returns Amount in lamports
 */
export const parseTokenAmount = (amount: string, decimals: number = 9): number => {
  const value = parseFloat(amount);
  return Math.floor(value * Math.pow(10, decimals));
};

/**
 * Validates if a string is a valid Solana public key
 * @param address - Address string to validate
 * @returns True if valid public key
 */
export const isValidPublicKey = (address: string): boolean => {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
};