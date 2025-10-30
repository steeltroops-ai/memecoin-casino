import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { MemecoinCasino } from "../target/types/memecoin_casino";
import { 
  PublicKey, 
  Keypair, 
  SystemProgram,
  SYSVAR_RECENT_BLOCKHASHES_PUBKEY,
} from "@solana/web3.js";
import { 
  TOKEN_PROGRAM_ID,
  createMint,
  createAccount,
  mintTo,
  getAccount,
} from "@solana/spl-token";
import { expect } from "chai";

describe("Resolve Bet Functionality", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.MemecoinCasino as Program<MemecoinCasino>;
  
  let tokenMint: PublicKey;
  let poolAuthority: Keypair;
  let player: Keypair;
  let poolPda: PublicKey;
  let poolVault: PublicKey;
  let playerTokenAccount: PublicKey;
  let poolAuthorityTokenAccount: PublicKey;

  before(async () => {
    // Initialize test accounts
    poolAuthority = Keypair.generate();
    player = Keypair.generate();

    // Airdrop SOL to test accounts
    await provider.connection.requestAirdrop(poolAuthority.publicKey, 2 * anchor.web3.LAMPORTS_PER_SOL);
    await provider.connection.requestAirdrop(player.publicKey, 2 * anchor.web3.LAMPORTS_PER_SOL);
    
    // Wait for airdrops to confirm
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Create test token mint
    tokenMint = await createMint(
      provider.connection,
      poolAuthority,
      poolAuthority.publicKey,
      null,
      6 // 6 decimals
    );

    // Create token accounts
    poolAuthorityTokenAccount = await createAccount(
      provider.connection,
      poolAuthority,
      tokenMint,
      poolAuthority.publicKey
    );

    playerTokenAccount = await createAccount(
      provider.connection,
      player,
      tokenMint,
      player.publicKey
    );

    // Mint tokens to accounts
    await mintTo(
      provider.connection,
      poolAuthority,
      tokenMint,
      poolAuthorityTokenAccount,
      poolAuthority,
      1000000 * 10**6 // 1M tokens
    );

    await mintTo(
      provider.connection,
      poolAuthority,
      tokenMint,
      playerTokenAccount,
      poolAuthority,
      100000 * 10**6 // 100K tokens
    );

    // Derive pool PDA
    [poolPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("pool"), tokenMint.toBuffer(), poolAuthority.publicKey.toBuffer()],
      program.programId
    );

    // Derive pool vault PDA
    [poolVault] = PublicKey.findProgramAddressSync(
      [Buffer.from("pool_vault"), poolPda.toBuffer()],
      program.programId
    );

    // Create pool
    const initialDeposit = new anchor.BN(10000 * 10**6); // 10K tokens
    const houseEdge = 200; // 2%

    await program.methods
      .createPool(initialDeposit, houseEdge)
      .accounts({
        authority: poolAuthority.publicKey,
        pool: poolPda,
        tokenMint: tokenMint,
        poolVault: poolVault,
        authorityTokenAccount: poolAuthorityTokenAccount,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: anchor.web3.SYSVAR_RENT_PUBKEY,
      })
      .signers([poolAuthority])
      .rpc();
  });

  it("Can resolve a coin flip bet", async () => {
    // Get current bet count for PDA derivation
    const poolAccount = await program.account.pool.fetch(poolPda);
    const betCount = poolAccount.betCount;

    // Derive bet PDA
    const [betPda] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("bet"),
        player.publicKey.toBuffer(),
        poolPda.toBuffer(),
        betCount.toArrayLike(Buffer, "le", 8)
      ],
      program.programId
    );

    // Derive bet escrow PDA
    const [betEscrow] = PublicKey.findProgramAddressSync(
      [Buffer.from("bet_escrow"), betPda.toBuffer()],
      program.programId
    );

    const betAmount = new anchor.BN(1000 * 10**6); // 1K tokens

    // Place bet on heads (true)
    await program.methods
      .placeBet(
        betAmount,
        { coinFlip: {} },
        { coinFlip: { choice: true } }
      )
      .accounts({
        player: player.publicKey,
        pool: poolPda,
        bet: betPda,
        playerTokenAccount: playerTokenAccount,
        betEscrow: betEscrow,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: anchor.web3.SYSVAR_RENT_PUBKEY,
      })
      .signers([player])
      .rpc();

    // Verify bet was placed
    const betAccount = await program.account.bet.fetch(betPda);
    expect(betAccount.amount.toNumber()).to.equal(1000 * 10**6);
    expect(betAccount.result).to.be.null;

    // Wait a few slots to ensure committed slot is reached
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Resolve bet
    await program.methods
      .resolveBet()
      .accounts({
        player: player.publicKey,
        pool: poolPda,
        bet: betPda,
        poolVault: poolVault,
        betEscrow: betEscrow,
        playerTokenAccount: playerTokenAccount,
        recentBlockhashes: SYSVAR_RECENT_BLOCKHASHES_PUBKEY,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([player])
      .rpc();

    // Verify bet was resolved
    const resolvedBet = await program.account.bet.fetch(betPda);
    expect(resolvedBet.result).to.not.be.null;
    expect(resolvedBet.result.randomValue).to.be.greaterThan(0);
    expect(resolvedBet.result.gameOutcome).to.be.oneOf([0, 1]); // heads or tails

    console.log("Bet resolved successfully:");
    console.log("- Random value:", resolvedBet.result.randomValue);
    console.log("- Game outcome:", resolvedBet.result.gameOutcome);
    console.log("- Player won:", resolvedBet.result.playerWon);
    console.log("- Payout amount:", resolvedBet.result.payoutAmount.toString());
  });
});