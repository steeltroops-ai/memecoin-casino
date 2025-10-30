import { useCallback, useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import { useCasinoProgram } from './useCasinoProgram';
import { cacheManager } from '../utils/cache';
import { Pool, Bet } from '../types/memecoin_casino';

interface OptimizedCasinoProgramMethods {
  // Cached pool operations
  getPoolCached: (poolAddress: PublicKey) => Promise<Pool | null>;
  getPoolsByTokenCached: (tokenMint: PublicKey) => Promise<{ address: PublicKey; account: Pool }[]>;
  getPoolsByAuthorityCached: (authority: PublicKey) => Promise<{ address: PublicKey; account: Pool }[]>;
  
  // Cached bet operations
  getBetCached: (betAddress: PublicKey) => Promise<Bet | null>;
  getPlayerBetsCached: (player: PublicKey) => Promise<{ address: PublicKey; account: Bet }[]>;
  
  // Cache management
  invalidatePoolCache: (poolAddress?: PublicKey, tokenMint?: PublicKey) => void;
  invalidateUserCache: (player: PublicKey) => void;
  
  // Original methods (pass-through)
  createPool: (tokenMint: PublicKey, initialDeposit: number, houseEdge: number) => Promise<string>;
  withdrawLiquidity: (poolAddress: PublicKey, amount: number) => Promise<string>;
  placeBet: (poolAddress: PublicKey, amount: number, gameType: any, betData: any) => Promise<string>;
  resolveBet: (betAddress: PublicKey) => Promise<string>;
  
  isReady: boolean;
}

/**
 * Optimized version of useCasinoProgram with aggressive caching
 */
export const useOptimizedCasinoProgram = (): OptimizedCasinoProgramMethods => {
  const casinoProgram = useCasinoProgram();

  // Cached pool fetching
  const getPoolCached = useCallback(async (poolAddress: PublicKey): Promise<Pool | null> => {
    // Check cache first
    const cached = cacheManager.getPool(poolAddress);
    if (cached) {
      return cached;
    }

    // Fetch from program
    const pool = await casinoProgram.getPool(poolAddress);
    if (pool) {
      cacheManager.setPool(poolAddress, pool);
    }
    
    return pool;
  }, [casinoProgram]);

  const getPoolsByTokenCached = useCallback(async (tokenMint: PublicKey) => {
    // Check cache first
    const cached = cacheManager.getPoolsByToken(tokenMint);
    if (cached) {
      return cached;
    }

    // Fetch from program
    const pools = await casinoProgram.getPoolsByToken(tokenMint);
    cacheManager.setPoolsByToken(tokenMint, pools);
    
    // Also cache individual pools
    pools.forEach(({ address, account }) => {
      cacheManager.setPool(address, account);
    });
    
    return pools;
  }, [casinoProgram]);

  const getPoolsByAuthorityCached = useCallback(async (authority: PublicKey) => {
    // Check cache first
    const cached = cacheManager.getPoolsByAuthority(authority);
    if (cached) {
      return cached;
    }

    // Fetch from program
    const pools = await casinoProgram.getPoolsByAuthority(authority);
    cacheManager.setPoolsByAuthority(authority, pools);
    
    // Also cache individual pools
    pools.forEach(({ address, account }) => {
      cacheManager.setPool(address, account);
    });
    
    return pools;
  }, [casinoProgram]);

  // Cached bet fetching
  const getBetCached = useCallback(async (betAddress: PublicKey): Promise<Bet | null> => {
    // Check cache first
    const cached = cacheManager.getBet(betAddress);
    if (cached) {
      return cached;
    }

    // Fetch from program
    const bet = await casinoProgram.getBet(betAddress);
    if (bet) {
      cacheManager.setBet(betAddress, bet);
    }
    
    return bet;
  }, [casinoProgram]);

  const getPlayerBetsCached = useCallback(async (player: PublicKey) => {
    // Check cache first
    const cached = cacheManager.getBetsByPlayer(player);
    if (cached) {
      return cached;
    }

    // Fetch from program
    const bets = await casinoProgram.getPlayerBets(player);
    cacheManager.setBetsByPlayer(player, bets);
    
    // Also cache individual bets
    bets.forEach(({ address, account }) => {
      cacheManager.setBet(address, account);
    });
    
    return bets;
  }, [casinoProgram]);

  // Cache invalidation methods
  const invalidatePoolCache = useCallback((poolAddress?: PublicKey, tokenMint?: PublicKey) => {
    if (poolAddress) {
      cacheManager.invalidatePool(poolAddress);
    }
    if (tokenMint) {
      cacheManager.invalidatePoolsByToken(tokenMint);
    }
  }, []);

  const invalidateUserCache = useCallback((player: PublicKey) => {
    cacheManager.invalidateUserData(player);
  }, []);

  // Optimized transaction methods that invalidate cache
  const createPoolOptimized = useCallback(async (
    tokenMint: PublicKey,
    initialDeposit: number,
    houseEdge: number
  ): Promise<string> => {
    const result = await casinoProgram.createPool(tokenMint, initialDeposit, houseEdge);
    
    // Invalidate relevant caches
    cacheManager.invalidatePoolsByToken(tokenMint);
    
    return result;
  }, [casinoProgram]);

  const withdrawLiquidityOptimized = useCallback(async (
    poolAddress: PublicKey,
    amount: number
  ): Promise<string> => {
    const result = await casinoProgram.withdrawLiquidity(poolAddress, amount);
    
    // Invalidate pool cache
    cacheManager.invalidatePool(poolAddress);
    
    return result;
  }, [casinoProgram]);

  const placeBetOptimized = useCallback(async (
    poolAddress: PublicKey,
    amount: number,
    gameType: any,
    betData: any
  ): Promise<string> => {
    const result = await casinoProgram.placeBet(poolAddress, amount, gameType, betData);
    
    // Invalidate relevant caches
    cacheManager.invalidatePool(poolAddress);
    
    return result;
  }, [casinoProgram]);

  const resolveBetOptimized = useCallback(async (betAddress: PublicKey): Promise<string> => {
    const result = await casinoProgram.resolveBet(betAddress);
    
    // Invalidate bet cache
    const bet = cacheManager.getBet(betAddress);
    if (bet) {
      const poolAddress = new PublicKey(bet.pool);
      cacheManager.invalidatePool(poolAddress);
    }
    
    return result;
  }, [casinoProgram]);

  return useMemo(() => ({
    // Cached methods
    getPoolCached,
    getPoolsByTokenCached,
    getPoolsByAuthorityCached,
    getBetCached,
    getPlayerBetsCached,
    
    // Cache management
    invalidatePoolCache,
    invalidateUserCache,
    
    // Optimized transaction methods
    createPool: createPoolOptimized,
    withdrawLiquidity: withdrawLiquidityOptimized,
    placeBet: placeBetOptimized,
    resolveBet: resolveBetOptimized,
    
    // State
    isReady: casinoProgram.isReady,
  }), [
    getPoolCached,
    getPoolsByTokenCached,
    getPoolsByAuthorityCached,
    getBetCached,
    getPlayerBetsCached,
    invalidatePoolCache,
    invalidateUserCache,
    createPoolOptimized,
    withdrawLiquidityOptimized,
    placeBetOptimized,
    resolveBetOptimized,
    casinoProgram.isReady,
  ]);
};