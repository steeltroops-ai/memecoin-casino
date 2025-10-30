import { useMemo } from 'react';
import { Program, AnchorProvider, Idl } from '@coral-xyz/anchor';
import { useWalletConnection } from './useWalletConnection';
import { PublicKey } from '@solana/web3.js';
import { IDL } from '../types/memecoin_casino';

// Program ID from the deployed program - update this when deployed
const PROGRAM_ID = new PublicKey('Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS');

interface ProgramState {
  program: Program<any> | null;
  provider: AnchorProvider | null;
  programId: PublicKey;
  isReady: boolean;
}

/**
 * Custom hook for interacting with the Memecoin Casino Anchor program
 * Provides typed program instance and helper methods
 */
export const useProgram = (): ProgramState => {
  const { connection, wallet, connected } = useWalletConnection();

  const { program, provider, isReady } = useMemo(() => {
    if (!connected || !wallet) {
      return { program: null, provider: null, isReady: false };
    }

    try {
      const provider = new AnchorProvider(
        connection,
        wallet,
        AnchorProvider.defaultOptions()
      );

      const program = new Program(
        IDL as unknown as Idl,
        provider
      );
      
      return {
        program,
        provider,
        isReady: true,
      };
    } catch (error) {
      console.error('Failed to initialize program:', error);
      return { program: null, provider: null, isReady: false };
    }
  }, [connection, wallet, connected]);

  return {
    program,
    provider,
    programId: PROGRAM_ID,
    isReady,
  };
};