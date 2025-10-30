import { PublicKey } from '@solana/web3.js';
import { Program } from '@coral-xyz/anchor';
import { Pool, Bet } from '../types/memecoin_casino';

/**
 * Utility functions for fetching and parsing program accounts
 */

/**
 * Derive pool PDA address
 */
export function getPoolAddress(
  authority: PublicKey,
  tokenMint: PublicKey,
  programId: PublicKey
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('pool'),
      authority.toBuffer(),
      tokenMint.toBuffer(),
    ],
    programId
  );
}

/**
 * Derive bet PDA address
 */
export function getBetAddress(
  player: PublicKey,
  pool: PublicKey,
  programId: PublicKey
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('bet'),
      player.toBuffer(),
      pool.toBuffer(),
      // Add timestamp or counter to make unique bets
      Buffer.from(Date.now().toString()),
    ],
    programId
  );
}

/**
 * Fetch a single pool account
 */
export async function fetchPool(
  program: Program<any>,
  poolAddress: PublicKey
): Promise<Pool | null> {
  try {
    const poolAccount = await (program.account as any).pool.fetch(poolAddress);
    return {
      authority: poolAccount.authority.toString(),
      tokenMint: poolAccount.tokenMint.toString(),
      tokenVault: poolAccount.tokenVault.toString(),
      totalLiquidity: poolAccount.totalLiquidity.toNumber(),
      activeBets: poolAccount.activeBets.toNumber(),
      houseEdge: poolAccount.houseEdge,
      totalVolume: poolAccount.totalVolume.toNumber(),
      totalProfit: poolAccount.totalProfit.toNumber(),
      betCount: poolAccount.betCount.toNumber(),
      createdAt: poolAccount.createdAt.toNumber(),
      bump: poolAccount.bump,
    };
  } catch (error) {
    console.error('Error fetching pool:', error);
    return null;
  }
}

/**
 * Fetch all pools for a specific token mint
 */
export async function fetchPoolsByToken(
  program: Program<any>,
  tokenMint: PublicKey
): Promise<{ address: PublicKey; account: Pool }[]> {
  try {
    const pools = await (program.account as any).pool.all([
      {
        memcmp: {
          offset: 32, // Skip authority (32 bytes)
          bytes: tokenMint.toBase58(),
        },
      },
    ]);

    return pools.map((pool: any) => ({
      address: pool.publicKey,
      account: {
        authority: pool.account.authority.toString(),
        tokenMint: pool.account.tokenMint.toString(),
        tokenVault: pool.account.tokenVault.toString(),
        totalLiquidity: pool.account.totalLiquidity.toNumber(),
        activeBets: pool.account.activeBets.toNumber(),
        houseEdge: pool.account.houseEdge,
        totalVolume: pool.account.totalVolume.toNumber(),
        totalProfit: pool.account.totalProfit.toNumber(),
        betCount: pool.account.betCount.toNumber(),
        createdAt: pool.account.createdAt.toNumber(),
        bump: pool.account.bump,
      },
    }));
  } catch (error) {
    console.error('Error fetching pools by token:', error);
    return [];
  }
}

/**
 * Fetch all pools created by a specific authority
 */
export async function fetchPoolsByAuthority(
  program: Program<any>,
  authority: PublicKey
): Promise<{ address: PublicKey; account: Pool }[]> {
  try {
    const pools = await (program.account as any).pool.all([
      {
        memcmp: {
          offset: 0,
          bytes: authority.toBase58(),
        },
      },
    ]);

    return pools.map((pool: any) => ({
      address: pool.publicKey,
      account: {
        authority: pool.account.authority.toString(),
        tokenMint: pool.account.tokenMint.toString(),
        tokenVault: pool.account.tokenVault.toString(),
        totalLiquidity: pool.account.totalLiquidity.toNumber(),
        activeBets: pool.account.activeBets.toNumber(),
        houseEdge: pool.account.houseEdge,
        totalVolume: pool.account.totalVolume.toNumber(),
        totalProfit: pool.account.totalProfit.toNumber(),
        betCount: pool.account.betCount.toNumber(),
        createdAt: pool.account.createdAt.toNumber(),
        bump: pool.account.bump,
      },
    }));
  } catch (error) {
    console.error('Error fetching pools by authority:', error);
    return [];
  }
}

/**
 * Fetch a single bet account
 */
export async function fetchBet(
  program: Program<any>,
  betAddress: PublicKey
): Promise<Bet | null> {
  try {
    const betAccount = await (program.account as any).bet.fetch(betAddress);
    return {
      player: betAccount.player.toString(),
      pool: betAccount.pool.toString(),
      amount: betAccount.amount.toNumber(),
      gameType: betAccount.gameType as any, // Type conversion needed
      betData: betAccount.betData as any, // Type conversion needed
      committedSlot: betAccount.committedSlot.toNumber(),
      result: betAccount.result ? {
        randomValue: betAccount.result.randomValue,
        gameOutcome: betAccount.result.gameOutcome,
        playerWon: betAccount.result.playerWon,
        payoutAmount: betAccount.result.payoutAmount.toNumber(),
        blockhash: betAccount.result.blockhash,
      } : null,
      createdAt: betAccount.createdAt.toNumber(),
      bump: betAccount.bump,
    };
  } catch (error) {
    console.error('Error fetching bet:', error);
    return null;
  }
}

/**
 * Fetch all bets for a specific player
 */
export async function fetchBetsByPlayer(
  program: Program<any>,
  player: PublicKey
): Promise<{ address: PublicKey; account: Bet }[]> {
  try {
    const bets = await (program.account as any).bet.all([
      {
        memcmp: {
          offset: 0,
          bytes: player.toBase58(),
        },
      },
    ]);

    return bets.map((bet: any) => ({
      address: bet.publicKey,
      account: {
        player: bet.account.player.toString(),
        pool: bet.account.pool.toString(),
        amount: bet.account.amount.toNumber(),
        gameType: bet.account.gameType as any,
        betData: bet.account.betData as any,
        committedSlot: bet.account.committedSlot.toNumber(),
        result: bet.account.result ? {
          randomValue: bet.account.result.randomValue,
          gameOutcome: bet.account.result.gameOutcome,
          playerWon: bet.account.result.playerWon,
          payoutAmount: bet.account.result.payoutAmount.toNumber(),
          blockhash: bet.account.result.blockhash,
        } : null,
        createdAt: bet.account.createdAt.toNumber(),
        bump: bet.account.bump,
      },
    }));
  } catch (error) {
    console.error('Error fetching bets by player:', error);
    return [];
  }
}

/**
 * Fetch all bets for a specific pool
 */
export async function fetchBetsByPool(
  program: Program<any>,
  pool: PublicKey
): Promise<{ address: PublicKey; account: Bet }[]> {
  try {
    const bets = await (program.account as any).bet.all([
      {
        memcmp: {
          offset: 32, // Skip player (32 bytes)
          bytes: pool.toBase58(),
        },
      },
    ]);

    return bets.map((bet: any) => ({
      address: bet.publicKey,
      account: {
        player: bet.account.player.toString(),
        pool: bet.account.pool.toString(),
        amount: bet.account.amount.toNumber(),
        gameType: bet.account.gameType as any,
        betData: bet.account.betData as any,
        committedSlot: bet.account.committedSlot.toNumber(),
        result: bet.account.result ? {
          randomValue: bet.account.result.randomValue,
          gameOutcome: bet.account.result.gameOutcome,
          playerWon: bet.account.result.playerWon,
          payoutAmount: bet.account.result.payoutAmount.toNumber(),
          blockhash: bet.account.result.blockhash,
        } : null,
        createdAt: bet.account.createdAt.toNumber(),
        bump: bet.account.bump,
      },
    }));
  } catch (error) {
    console.error('Error fetching bets by pool:', error);
    return [];
  }
}

/**
 * Calculate available liquidity for a pool (total - active bets)
 */
export function getAvailableLiquidity(pool: Pool): number {
  return pool.totalLiquidity - pool.activeBets;
}

/**
 * Calculate maximum bet amount (1% of total liquidity)
 */
export function getMaxBetAmount(pool: Pool): number {
  return Math.floor(pool.totalLiquidity * 0.01);
}

/**
 * Calculate pool APY based on volume and time
 */
export function calculatePoolAPY(pool: Pool): number {
  const now = Date.now() / 1000;
  const ageInSeconds = now - pool.createdAt;
  const ageInYears = ageInSeconds / (365 * 24 * 3600);
  
  if (ageInYears === 0 || pool.totalLiquidity === 0) {
    return 0;
  }
  
  const annualizedProfit = pool.totalProfit / ageInYears;
  return (annualizedProfit / pool.totalLiquidity) * 100;
}