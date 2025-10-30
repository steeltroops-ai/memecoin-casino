import { useCallback } from 'react';
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY, SYSVAR_SLOT_HASHES_PUBKEY } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from '@solana/spl-token';
import { BN } from '@coral-xyz/anchor';
import { useProgram } from './useProgram';
import { useWallet } from './useWallet';
import { 
  getPoolAddress, 
  getBetAddress, 
  fetchPool, 
  fetchBet,
  fetchPoolsByToken,
  fetchBetsByPlayer,
  fetchPoolsByAuthority
} from '../utils/accounts';
import { logError, parseAnchorError } from '../utils/errors';
import { GameType, BetData, Pool, Bet } from '../types/memecoin_casino';

export interface CasinoProgramMethods {
  // Pool operations
  createPool: (tokenMint: PublicKey, initialDeposit: number, houseEdge: number) => Promise<string>;
  withdrawLiquidity: (poolAddress: PublicKey, amount: number) => Promise<string>;
  
  // Bet operations
  placeBet: (poolAddress: PublicKey, amount: number, gameType: GameType, betData: BetData) => Promise<string>;
  resolveBet: (betAddress: PublicKey) => Promise<string>;
  
  // Account fetching
  getPool: (poolAddress: PublicKey) => Promise<Pool | null>;
  getBet: (betAddress: PublicKey) => Promise<Bet | null>;
  getPoolsByToken: (tokenMint: PublicKey) => Promise<{ address: PublicKey; account: Pool }[]>;
  getPlayerBets: (player: PublicKey) => Promise<{ address: PublicKey; account: Bet }[]>;
  getPoolsByAuthority: (authority: PublicKey) => Promise<{ address: PublicKey; account: Pool }[]>;
  
  // Utility methods
  derivePoolAddress: (authority: PublicKey, tokenMint: PublicKey) => [PublicKey, number];
  deriveBetAddress: (player: PublicKey, pool: PublicKey) => [PublicKey, number];
  
  // State
  isReady: boolean;
}

/**
 * Hook for interacting with the Casino program
 * Provides high-level methods for all program operations
 */
export const useCasinoProgram = (): CasinoProgramMethods => {
  const { program, programId, isReady: programReady } = useProgram();
  const { publicKey, signAndSendTransactionWithRetry, isReady: walletReady } = useWallet();

  const isReady = programReady && walletReady && program !== null;

  // Create pool instruction
  const createPool = useCallback(async (
    tokenMint: PublicKey,
    initialDeposit: number,
    houseEdge: number
  ): Promise<string> => {
    if (!program || !publicKey) {
      throw new Error('Program or wallet not ready');
    }

    try {
      const [poolAddress] = getPoolAddress(publicKey, tokenMint, programId);
      const authorityTokenAccount = await getAssociatedTokenAddress(tokenMint, publicKey);
      
      // Derive token vault PDA
      const [tokenVault] = PublicKey.findProgramAddressSync(
        [Buffer.from('vault'), poolAddress.toBuffer()],
        programId
      );

      const tx = await (program.methods as any)
        .createPool(new BN(initialDeposit), houseEdge)
        .accounts({
          pool: poolAddress,
          authority: publicKey,
          tokenMint,
          tokenVault,
          authorityTokenAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: SYSVAR_RENT_PUBKEY,
        })
        .transaction();

      return await signAndSendTransactionWithRetry(tx);
    } catch (error) {
      logError(error, 'Create Pool');
      throw parseAnchorError(error);
    }
  }, [program, publicKey, programId, signAndSendTransactionWithRetry]);

  // Withdraw liquidity instruction
  const withdrawLiquidity = useCallback(async (
    poolAddress: PublicKey,
    amount: number
  ): Promise<string> => {
    if (!program || !publicKey) {
      throw new Error('Program or wallet not ready');
    }

    try {
      const pool = await fetchPool(program, poolAddress);
      if (!pool) {
        throw new Error('Pool not found');
      }

      const tokenMint = new PublicKey(pool.tokenMint);
      const tokenVault = new PublicKey(pool.tokenVault);
      const authorityTokenAccount = await getAssociatedTokenAddress(tokenMint, publicKey);

      const tx = await (program.methods as any)
        .withdrawLiquidity(new BN(amount))
        .accounts({
          pool: poolAddress,
          authority: publicKey,
          tokenVault,
          authorityTokenAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .transaction();

      return await signAndSendTransactionWithRetry(tx);
    } catch (error) {
      logError(error, 'Withdraw Liquidity');
      throw parseAnchorError(error);
    }
  }, [program, publicKey, signAndSendTransactionWithRetry]);

  // Place bet instruction
  const placeBet = useCallback(async (
    poolAddress: PublicKey,
    amount: number,
    gameType: GameType,
    betData: BetData
  ): Promise<string> => {
    if (!program || !publicKey) {
      throw new Error('Program or wallet not ready');
    }

    // Validate transaction parameters for security
    if (!poolAddress || poolAddress.equals(PublicKey.default)) {
      throw new Error('Invalid pool address');
    }
    
    if (!amount || amount <= 0 || !Number.isFinite(amount)) {
      throw new Error('Invalid bet amount');
    }
    
    if (amount > Number.MAX_SAFE_INTEGER) {
      throw new Error('Bet amount too large');
    }

    try {
      const pool = await fetchPool(program, poolAddress);
      if (!pool) {
        throw new Error('Pool not found');
      }

      const tokenMint = new PublicKey(pool.tokenMint);
      const tokenVault = new PublicKey(pool.tokenVault);
      const playerTokenAccount = await getAssociatedTokenAddress(tokenMint, publicKey);
      
      const [betAddress] = getBetAddress(publicKey, poolAddress, programId);

      // Convert game type and bet data to program format
      const programGameType = { [gameType.toLowerCase()]: {} };
      let programBetData;
      
      if ('coinFlip' in betData) {
        programBetData = { coinFlip: betData.coinFlip };
      } else if ('diceRoll' in betData) {
        programBetData = { diceRoll: betData.diceRoll };
      } else if ('roulette' in betData) {
        programBetData = { roulette: betData.roulette };
      }

      const tx = await (program.methods as any)
        .placeBet(new BN(amount), programGameType, programBetData)
        .accounts({
          bet: betAddress,
          pool: poolAddress,
          player: publicKey,
          playerTokenAccount,
          tokenVault,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: SYSVAR_RENT_PUBKEY,
          slotHashes: SYSVAR_SLOT_HASHES_PUBKEY,
        })
        .transaction();

      return await signAndSendTransactionWithRetry(tx);
    } catch (error) {
      logError(error, 'Place Bet');
      throw parseAnchorError(error);
    }
  }, [program, publicKey, programId, signAndSendTransactionWithRetry]);

  // Resolve bet instruction
  const resolveBet = useCallback(async (
    betAddress: PublicKey
  ): Promise<string> => {
    if (!program || !publicKey) {
      throw new Error('Program or wallet not ready');
    }

    try {
      const bet = await fetchBet(program, betAddress);
      if (!bet) {
        throw new Error('Bet not found');
      }

      const poolAddress = new PublicKey(bet.pool);
      const pool = await fetchPool(program, poolAddress);
      if (!pool) {
        throw new Error('Pool not found');
      }

      const player = new PublicKey(bet.player);
      const tokenMint = new PublicKey(pool.tokenMint);
      const tokenVault = new PublicKey(pool.tokenVault);
      const playerTokenAccount = await getAssociatedTokenAddress(tokenMint, player);

      const tx = await (program.methods as any)
        .resolveBet()
        .accounts({
          bet: betAddress,
          pool: poolAddress,
          player,
          playerTokenAccount,
          tokenVault,
          tokenProgram: TOKEN_PROGRAM_ID,
          slotHashes: SYSVAR_SLOT_HASHES_PUBKEY,
        })
        .transaction();

      return await signAndSendTransactionWithRetry(tx);
    } catch (error) {
      logError(error, 'Resolve Bet');
      throw parseAnchorError(error);
    }
  }, [program, signAndSendTransactionWithRetry]);

  // Account fetching methods
  const getPool = useCallback(async (poolAddress: PublicKey): Promise<Pool | null> => {
    if (!program) return null;
    return fetchPool(program, poolAddress);
  }, [program]);

  const getBet = useCallback(async (betAddress: PublicKey): Promise<Bet | null> => {
    if (!program) return null;
    return fetchBet(program, betAddress);
  }, [program]);

  const getPoolsByToken = useCallback(async (tokenMint: PublicKey) => {
    if (!program) return [];
    return fetchPoolsByToken(program, tokenMint);
  }, [program]);

  const getPlayerBets = useCallback(async (player: PublicKey) => {
    if (!program) return [];
    return fetchBetsByPlayer(program, player);
  }, [program]);

  const getPoolsByAuthority = useCallback(async (authority: PublicKey) => {
    if (!program) return [];
    return fetchPoolsByAuthority(program, authority);
  }, [program]);

  // Utility methods
  const derivePoolAddress = useCallback((authority: PublicKey, tokenMint: PublicKey) => {
    return getPoolAddress(authority, tokenMint, programId);
  }, [programId]);

  const deriveBetAddress = useCallback((player: PublicKey, pool: PublicKey) => {
    return getBetAddress(player, pool, programId);
  }, [programId]);

  return {
    // Pool operations
    createPool,
    withdrawLiquidity,
    
    // Bet operations
    placeBet,
    resolveBet,
    
    // Account fetching
    getPool,
    getBet,
    getPoolsByToken,
    getPlayerBets,
    getPoolsByAuthority,
    
    // Utility methods
    derivePoolAddress,
    deriveBetAddress,
    
    // State
    isReady,
  };
};