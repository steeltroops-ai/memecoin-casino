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

describe("Bet Resolution and Randomness", () => {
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
    await new Promise(resolve => setTimeout(resolve, 1000));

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
  });

  it("Creates a pool for testing", async () => {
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

    const poolAccount = await program.account.pool.fetch(poolPda);
    expect(poolAccount.totalLiquidity.toNumber()).to.equal(10000 * 10**6);
    expect(poolAccount.houseEdge).to.equal(200);
  });

  describe("Coin Flip Game Resolution", () => {
    let betPda: PublicKey;
    let betEscrow: PublicKey;
    let betAmount: anchor.BN;

    beforeEach(async () => {
      // Get current bet count for PDA derivation
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      // Derive bet PDA
      [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      // Derive bet escrow PDA
      [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      betAmount = new anchor.BN(1000 * 10**6); // 1K tokens
    });

    it("Places and resolves a winning coin flip bet", async () => {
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
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Get player balance before resolution
      const playerBalanceBefore = await getAccount(provider.connection, playerTokenAccount);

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

      // Check if payout calculation is correct
      if (resolvedBet.result.playerWon) {
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.greaterThan(betAmount.toNumber());
        
        // Verify player received payout
        const playerBalanceAfter = await getAccount(provider.connection, playerTokenAccount);
        expect(Number(playerBalanceAfter.amount)).to.be.greaterThan(Number(playerBalanceBefore.amount));
      } else {
        expect(resolvedBet.result.payoutAmount.toNumber()).to.equal(0);
      }

      // Verify pool statistics were updated
      const poolAccount = await program.account.pool.fetch(poolPda);
      expect(poolAccount.activeBets.toNumber()).to.equal(0); // Bet should be resolved
    });

    it("Places and resolves a losing coin flip bet", async () => {
      // Get current bet count for new bet
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      // Derive new bet PDA
      const [newBetPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [newBetEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), newBetPda.toBuffer()],
        program.programId
      );

      // Place another bet
      await program.methods
        .placeBet(
          betAmount,
          { coinFlip: {} },
          { coinFlip: { choice: false } } // bet on tails
        )
        .accounts({
          player: player.publicKey,
          pool: poolPda,
          bet: newBetPda,
          playerTokenAccount: playerTokenAccount,
          betEscrow: newBetEscrow,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: anchor.web3.SYSVAR_RENT_PUBKEY,
        })
        .signers([player])
        .rpc();

      // Wait for committed slot
      await new Promise(resolve => setTimeout(resolve, 2000));

      const poolBalanceBefore = await getAccount(provider.connection, poolVault);

      // Resolve bet
      await program.methods
        .resolveBet()
        .accounts({
          player: player.publicKey,
          pool: poolPda,
          bet: newBetPda,
          poolVault: poolVault,
          betEscrow: newBetEscrow,
          playerTokenAccount: playerTokenAccount,
          recentBlockhashes: SYSVAR_RECENT_BLOCKHASHES_PUBKEY,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .signers([player])
        .rpc();

      const resolvedBet = await program.account.bet.fetch(newBetPda);
      
      // If player lost, pool should have gained the bet amount
      if (!resolvedBet.result.playerWon) {
        const poolBalanceAfter = await getAccount(provider.connection, poolVault);
        expect(Number(poolBalanceAfter.amount)).to.be.greaterThan(Number(poolBalanceBefore.amount));
        
        // Verify pool profit increased
        const updatedPool = await program.account.pool.fetch(poolPda);
        expect(updatedPool.totalProfit.toNumber()).to.be.greaterThan(0);
      }
    });
  });

  describe("Dice Roll Game Resolution", () => {
    it("Resolves dice roll bet with correct odds calculation", async () => {
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      const [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      const betAmount = new anchor.BN(500 * 10**6);

      // Place dice roll bet (over 7)
      await program.methods
        .placeBet(
          betAmount,
          { diceRoll: {} },
          { diceRoll: { target: 7, isOver: true } }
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

      // Wait for committed slot
      await new Promise(resolve => setTimeout(resolve, 2000));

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

      const resolvedBet = await program.account.bet.fetch(betPda);
      
      // Verify dice result is in valid range (2-12)
      expect(resolvedBet.result.gameOutcome).to.be.at.least(2);
      expect(resolvedBet.result.gameOutcome).to.be.at.most(12);

      // Verify win/loss logic
      const diceResult = resolvedBet.result.gameOutcome;
      const expectedWin = diceResult > 7;
      expect(resolvedBet.result.playerWon).to.equal(expectedWin);

      // If won, verify payout is calculated with correct odds
      if (resolvedBet.result.playerWon) {
        // For "over 7", winning outcomes are 8,9,10,11,12 = 5 outcomes out of 11
        // Base odds should be 11/5 = 2.2x, minus house edge
        const expectedMultiplier = (11.0 / 5.0) * 0.98; // 2% house edge
        const expectedPayout = Math.floor(betAmount.toNumber() * expectedMultiplier);
        
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.at.least(betAmount.toNumber());
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(expectedPayout, expectedPayout * 0.1);
      }
    });
  });

  describe("Roulette Game Resolution", () => {
    it("Resolves roulette color bet correctly", async () => {
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      const [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      const betAmount = new anchor.BN(750 * 10**6);

      // Place roulette bet on red
      await program.methods
        .placeBet(
          betAmount,
          { roulette: {} },
          { roulette: { betType: { red: {} } } }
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

      // Wait for committed slot
      await new Promise(resolve => setTimeout(resolve, 2000));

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

      const resolvedBet = await program.account.bet.fetch(betPda);
      
      // Verify roulette result is in valid range (0-36)
      expect(resolvedBet.result.gameOutcome).to.be.at.least(0);
      expect(resolvedBet.result.gameOutcome).to.be.at.most(36);

      // Verify red number logic
      const rouletteResult = resolvedBet.result.gameOutcome;
      const redNumbers = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
      const expectedWin = redNumbers.includes(rouletteResult);
      expect(resolvedBet.result.playerWon).to.equal(expectedWin);

      // If won, verify 2x payout minus house edge
      if (resolvedBet.result.playerWon) {
        const expectedPayout = Math.floor(betAmount.toNumber() * 2.0 * 0.98); // 2x with 2% house edge
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(expectedPayout, expectedPayout * 0.1);
      }
    });

    it("Resolves roulette number bet correctly", async () => {
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      const [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      const betAmount = new anchor.BN(100 * 10**6);

      // Place roulette bet on number 17
      await program.methods
        .placeBet(
          betAmount,
          { roulette: {} },
          { roulette: { betType: { number: { value: 17 } } } }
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

      // Wait for committed slot
      await new Promise(resolve => setTimeout(resolve, 2000));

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

      const resolvedBet = await program.account.bet.fetch(betPda);
      
      // Verify win/loss logic for specific number
      const expectedWin = resolvedBet.result.gameOutcome === 17;
      expect(resolvedBet.result.playerWon).to.equal(expectedWin);

      // If won, verify 36x payout minus house edge
      if (resolvedBet.result.playerWon) {
        const expectedPayout = Math.floor(betAmount.toNumber() * 36.0 * 0.98); // 36x with 2% house edge
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(expectedPayout, expectedPayout * 0.1);
      }
    });

    it("Resolves roulette even/odd bet correctly", async () => {
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      const [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      const betAmount = new anchor.BN(500 * 10**6);

      // Place roulette bet on even
      await program.methods
        .placeBet(
          betAmount,
          { roulette: {} },
          { roulette: { betType: { even: {} } } }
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

      // Wait for committed slot to be reached
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Resolve the bet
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

      const resolvedBet = await program.account.bet.fetch(betPda);
      
      // Verify roulette result is in valid range (0-36)
      expect(resolvedBet.result.gameOutcome).to.be.at.least(0);
      expect(resolvedBet.result.gameOutcome).to.be.at.most(36);

      // Verify even number logic (0 should not win even bets)
      const rouletteResult = resolvedBet.result.gameOutcome;
      const expectedWin = rouletteResult !== 0 && rouletteResult % 2 === 0;
      expect(resolvedBet.result.playerWon).to.equal(expectedWin);

      // If won, verify 2x payout minus house edge
      if (resolvedBet.result.playerWon) {
        const expectedPayout = Math.floor(betAmount.toNumber() * 2.0 * 0.98); // 2x with 2% house edge
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(expectedPayout, expectedPayout * 0.1);
      }
    });

    it("Resolves roulette odd bet correctly", async () => {
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      const [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      const betAmount = new anchor.BN(300 * 10**6);

      // Place roulette bet on odd
      await program.methods
        .placeBet(
          betAmount,
          { roulette: {} },
          { roulette: { betType: { odd: {} } } }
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

      // Wait for committed slot to be reached
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Resolve the bet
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

      const resolvedBet = await program.account.bet.fetch(betPda);
      
      // Verify roulette result is in valid range (0-36)
      expect(resolvedBet.result.gameOutcome).to.be.at.least(0);
      expect(resolvedBet.result.gameOutcome).to.be.at.most(36);

      // Verify odd number logic
      const rouletteResult = resolvedBet.result.gameOutcome;
      const expectedWin = rouletteResult % 2 === 1;
      expect(resolvedBet.result.playerWon).to.equal(expectedWin);

      // If won, verify 2x payout minus house edge
      if (resolvedBet.result.playerWon) {
        const expectedPayout = Math.floor(betAmount.toNumber() * 2.0 * 0.98); // 2x with 2% house edge
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(expectedPayout, expectedPayout * 0.1);
      }
    });

    it("Resolves roulette black bet correctly", async () => {
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      const [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      const betAmount = new anchor.BN(400 * 10**6);

      // Place roulette bet on black
      await program.methods
        .placeBet(
          betAmount,
          { roulette: {} },
          { roulette: { betType: { black: {} } } }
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

      // Wait for committed slot to be reached
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Resolve the bet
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

      const resolvedBet = await program.account.bet.fetch(betPda);
      
      // Verify roulette result is in valid range (0-36)
      expect(resolvedBet.result.gameOutcome).to.be.at.least(0);
      expect(resolvedBet.result.gameOutcome).to.be.at.most(36);

      // Verify black number logic
      const rouletteResult = resolvedBet.result.gameOutcome;
      const blackNumbers = [2,4,6,8,10,11,13,15,17,20,22,24,26,28,29,31,33,35];
      const expectedWin = blackNumbers.includes(rouletteResult);
      expect(resolvedBet.result.playerWon).to.equal(expectedWin);

      // If won, verify 2x payout minus house edge
      if (resolvedBet.result.playerWon) {
        const expectedPayout = Math.floor(betAmount.toNumber() * 2.0 * 0.98); // 2x with 2% house edge
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(expectedPayout, expectedPayout * 0.1);
      }
    });
  });

  describe("Randomness and Fairness", () => {
    it("Generates different random values for consecutive bets", async () => {
      const betAmount = new anchor.BN(100 * 10**6);
      const results: number[] = [];

      // Place and resolve multiple bets to test randomness
      for (let i = 0; i < 5; i++) {
        const poolAccount = await program.account.pool.fetch(poolPda);
        const betCount = poolAccount.betCount;

        const [betPda] = PublicKey.findProgramAddressSync(
          [
            Buffer.from("bet"),
            player.publicKey.toBuffer(),
            poolPda.toBuffer(),
            betCount.toArrayLike(Buffer, "le", 8)
          ],
          program.programId
        );

        const [betEscrow] = PublicKey.findProgramAddressSync(
          [Buffer.from("bet_escrow"), betPda.toBuffer()],
          program.programId
        );

        // Place bet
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

        // Wait for committed slot
        await new Promise(resolve => setTimeout(resolve, 1000));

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

        const resolvedBet = await program.account.bet.fetch(betPda);
        results.push(resolvedBet.result.randomValue);
      }

      // Verify we got different random values (not all the same)
      const uniqueValues = new Set(results);
      expect(uniqueValues.size).to.be.greaterThan(1, "Random values should vary between bets");
    });

    it("Prevents resolving bet before committed slot", async () => {
      const poolAccount = await program.account.pool.fetch(poolPda);
      const betCount = poolAccount.betCount;

      const [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          poolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      const betAmount = new anchor.BN(100 * 10**6);

      // Place bet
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

      // Try to resolve immediately (should fail)
      try {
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
        
        expect.fail("Should have failed to resolve bet before committed slot");
      } catch (error) {
        expect(error.message).to.include("SlotNotReached");
      }
    });
  });
});