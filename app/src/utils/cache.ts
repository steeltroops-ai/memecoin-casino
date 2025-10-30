import { PublicKey } from '@solana/web3.js';
import { Pool, Bet } from '../types/memecoin_casino';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

interface PoolCacheData {
  address: PublicKey;
  account: Pool;
}

interface BetCacheData {
  address: PublicKey;
  account: Bet;
}

class CacheManager {
  private cache = new Map<string, CacheEntry<any>>();
  private readonly DEFAULT_TTL = 30000; // 30 seconds
  private readonly POOL_TTL = 10000; // 10 seconds for pools (more frequent updates)
  private readonly STATS_TTL = 60000; // 1 minute for statistics

  private generateKey(prefix: string, ...parts: (string | PublicKey)[]): string {
    return `${prefix}:${parts.map(p => p.toString()).join(':')}`;
  }

  private isExpired(entry: CacheEntry<any>): boolean {
    return Date.now() - entry.timestamp > entry.ttl;
  }

  private set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  private get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry || this.isExpired(entry)) {
      this.cache.delete(key);
      return null;
    }
    return entry.data;
  }

  // Pool caching methods
  setPool(address: PublicKey, pool: Pool): void {
    const key = this.generateKey('pool', address);
    this.set(key, pool, this.POOL_TTL);
  }

  getPool(address: PublicKey): Pool | null {
    const key = this.generateKey('pool', address);
    return this.get<Pool>(key);
  }

  setPoolsByToken(tokenMint: PublicKey, pools: PoolCacheData[]): void {
    const key = this.generateKey('pools_by_token', tokenMint);
    this.set(key, pools, this.POOL_TTL);
  }

  getPoolsByToken(tokenMint: PublicKey): PoolCacheData[] | null {
    const key = this.generateKey('pools_by_token', tokenMint);
    return this.get<PoolCacheData[]>(key);
  }

  setPoolsByAuthority(authority: PublicKey, pools: PoolCacheData[]): void {
    const key = this.generateKey('pools_by_authority', authority);
    this.set(key, pools, this.POOL_TTL);
  }

  getPoolsByAuthority(authority: PublicKey): PoolCacheData[] | null {
    const key = this.generateKey('pools_by_authority', authority);
    return this.get<PoolCacheData[]>(key);
  }

  // Bet caching methods
  setBet(address: PublicKey, bet: Bet): void {
    const key = this.generateKey('bet', address);
    this.set(key, bet, this.DEFAULT_TTL);
  }

  getBet(address: PublicKey): Bet | null {
    const key = this.generateKey('bet', address);
    return this.get<Bet>(key);
  }

  setBetsByPlayer(player: PublicKey, bets: BetCacheData[]): void {
    const key = this.generateKey('bets_by_player', player);
    this.set(key, bets, this.DEFAULT_TTL);
  }

  getBetsByPlayer(player: PublicKey): BetCacheData[] | null {
    const key = this.generateKey('bets_by_player', player);
    return this.get<BetCacheData[]>(key);
  }

  // Statistics caching
  setUserStats(player: PublicKey, stats: any): void {
    const key = this.generateKey('user_stats', player);
    this.set(key, stats, this.STATS_TTL);
  }

  getUserStats(player: PublicKey): any | null {
    const key = this.generateKey('user_stats', player);
    return this.get<any>(key);
  }

  setTokenBalance(wallet: PublicKey, tokenMint: PublicKey, balance: number): void {
    const key = this.generateKey('token_balance', wallet, tokenMint);
    this.set(key, balance, 5000); // 5 seconds for balance
  }

  getTokenBalance(wallet: PublicKey, tokenMint: PublicKey): number | null {
    const key = this.generateKey('token_balance', wallet, tokenMint);
    return this.get<number>(key);
  }

  // Cache invalidation methods
  invalidatePool(address: PublicKey): void {
    const key = this.generateKey('pool', address);
    this.cache.delete(key);
  }

  invalidatePoolsByToken(tokenMint: PublicKey): void {
    const key = this.generateKey('pools_by_token', tokenMint);
    this.cache.delete(key);
  }

  invalidateUserData(player: PublicKey): void {
    const patterns = ['bets_by_player', 'user_stats'];
    patterns.forEach(pattern => {
      const key = this.generateKey(pattern, player);
      this.cache.delete(key);
    });
  }

  // Clear expired entries
  cleanup(): void {
    for (const [key, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        this.cache.delete(key);
      }
    }
  }

  // Clear all cache
  clear(): void {
    this.cache.clear();
  }

  // Get cache stats
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Singleton instance
export const cacheManager = new CacheManager();

// Auto-cleanup every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(() => {
    cacheManager.cleanup();
  }, 5 * 60 * 1000);
}