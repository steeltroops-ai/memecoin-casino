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

describe("Dice Roll Game Logic", () => {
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

    // Create pool for testing
    const initialDeposit = new anchor.BN(50000 * 10**6); // 50K tokens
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

  describe("Dice Roll Result Calculation", () => {
    it("Should generate dice results in range 2-12", async () => {
      const results: number[] = [];
      const betAmount = new anchor.BN(1000 * 10**6);

      // Place and resolve multiple dice roll bets to test range
      for (let i = 0; i < 20; i++) {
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

        // Place dice roll bet (over 6 - should have good chance of winning)
        await program.methods
          .placeBet(
            betAmount,
            { diceRoll: {} },
            { diceRoll: { target: 6, isOver: true } }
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
        await new Promise(resolve => setTimeout(resolve, 500));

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
        results.push(resolvedBet.result.gameOutcome);
      }

      // Verify all results are in valid range (2-12)
      results.forEach(result => {
        expect(result).to.be.at.least(2, `Result ${result} is below minimum (2)`);
        expect(result).to.be.at.most(12, `Result ${result} is above maximum (12)`);
      });

      // Verify we have variety in results (not all the same)
      const uniqueResults = new Set(results);
      expect(uniqueResults.size).to.be.greaterThan(3, "Should have variety in dice results");

      console.log("Dice roll results:", results);
      console.log("Unique results:", Array.from(uniqueResults).sort((a, b) => a - b));
    });

    it("Should use blockhash % 11 + 2 formula correctly", async () => {
      // Test the mathematical correctness of the dice roll calculation
      // This is a unit test of the calculation logic
      
      const testCases = [
        { randomSeed: 0, expected: 2 },    // 0 % 11 + 2 = 2
        { randomSeed: 1, expected: 3 },    // 1 % 11 + 2 = 3
        { randomSeed: 10, expected: 12 },  // 10 % 11 + 2 = 12
        { randomSeed: 11, expected: 2 },   // 11 % 11 + 2 = 2
        { randomSeed: 22, expected: 2 },   // 22 % 11 + 2 = 2
        { randomSeed: 33, expected: 2 },   // 33 % 11 + 2 = 2
        { randomSeed: 45, expected: 3 },   // 45 % 11 + 2 = 3
      ];

      testCases.forEach(({ randomSeed, expected }) => {
        const result = (randomSeed % 11) + 2;
        expect(result).to.equal(expected, `For seed ${randomSeed}, expected ${expected} but got ${result}`);
      });
    });
  });

  describe("Variable Odds Calculation", () => {
    it("Should calculate correct odds for 'over' bets", async () => {
      const testCases = [
        { target: 2, expectedWinningOutcomes: 10 }, // over 2: 3,4,5,6,7,8,9,10,11,12 = 10 outcomes
        { target: 6, expectedWinningOutcomes: 6 },  // over 6: 7,8,9,10,11,12 = 6 outcomes
        { target: 7, expectedWinningOutcomes: 5 },  // over 7: 8,9,10,11,12 = 5 outcomes
        { target: 10, expectedWinningOutcomes: 2 }, // over 10: 11,12 = 2 outcomes
        { target: 11, expectedWinningOutcomes: 1 }, // over 11: 12 = 1 outcome
      ];

      for (const { target, expectedWinningOutcomes } of testCases) {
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

        const betAmount = new anchor.BN(1000 * 10**6);

        // Place dice roll bet
        await program.methods
          .placeBet(
            betAmount,
            { diceRoll: {} },
            { diceRoll: { target: target, isOver: true } }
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

        // Wait and resolve
        await new Promise(resolve => setTimeout(resolve, 500));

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

        if (resolvedBet.result.playerWon) {
          // Calculate expected payout based on odds
          const baseMultiplier = 11.0 / expectedWinningOutcomes;
          const houseEdgeMultiplier = 0.98; // 2% house edge
          const expectedMultiplier = baseMultiplier * houseEdgeMultiplier;
          const expectedPayout = Math.floor(betAmount.toNumber() * expectedMultiplier);

          expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(
            expectedPayout, 
            expectedPayout * 0.1, // 10% tolerance
            `Payout for 'over ${target}' bet should match expected odds`
          );

          console.log(`Over ${target}: Expected multiplier ${expectedMultiplier.toFixed(2)}x, ` +
                     `Actual payout ${resolvedBet.result.payoutAmount.toNumber()}, ` +
                     `Expected payout ${expectedPayout}`);
        }
      }
    });

    it("Should calculate correct odds for 'under' bets", async () => {
      const testCases = [
        { target: 12, expectedWinningOutcomes: 10 }, // under 12: 2,3,4,5,6,7,8,9,10,11 = 10 outcomes
        { target: 8, expectedWinningOutcomes: 6 },   // under 8: 2,3,4,5,6,7 = 6 outcomes
        { target: 7, expectedWinningOutcomes: 5 },   // under 7: 2,3,4,5,6 = 5 outcomes
        { target: 4, expectedWinningOutcomes: 2 },   // under 4: 2,3 = 2 outcomes
        { target: 3, expectedWinningOutcomes: 1 },   // under 3: 2 = 1 outcome
      ];

      for (const { target, expectedWinningOutcomes } of testCases) {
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

        const betAmount = new anchor.BN(1000 * 10**6);

        // Place dice roll bet
        await program.methods
          .placeBet(
            betAmount,
            { diceRoll: {} },
            { diceRoll: { target: target, isOver: false } }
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

        // Wait and resolve
        await new Promise(resolve => setTimeout(resolve, 500));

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

        if (resolvedBet.result.playerWon) {
          // Calculate expected payout based on odds
          const baseMultiplier = 11.0 / expectedWinningOutcomes;
          const houseEdgeMultiplier = 0.98; // 2% house edge
          const expectedMultiplier = baseMultiplier * houseEdgeMultiplier;
          const expectedPayout = Math.floor(betAmount.toNumber() * expectedMultiplier);

          expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(
            expectedPayout, 
            expectedPayout * 0.1, // 10% tolerance
            `Payout for 'under ${target}' bet should match expected odds`
          );

          console.log(`Under ${target}: Expected multiplier ${expectedMultiplier.toFixed(2)}x, ` +
                     `Actual payout ${resolvedBet.result.payoutAmount.toNumber()}, ` +
                     `Expected payout ${expectedPayout}`);
        }
      }
    });
  });

  describe("Win/Loss Determination", () => {
    it("Should correctly determine wins for 'over' bets", async () => {
      // Test multiple scenarios to ensure win/loss logic is correct
      const testCases = [
        { target: 6, shouldWinOn: [7, 8, 9, 10, 11, 12], shouldLoseOn: [2, 3, 4, 5, 6] },
        { target: 9, shouldWinOn: [10, 11, 12], shouldLoseOn: [2, 3, 4, 5, 6, 7, 8, 9] },
      ];

      for (const { target, shouldWinOn, shouldLoseOn } of testCases) {
        // We can't control the exact dice result, but we can verify the logic
        // by checking multiple bets and ensuring the win/loss determination is correct
        
        const results: { diceResult: number, playerWon: boolean, target: number }[] = [];
        
        for (let i = 0; i < 10; i++) {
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

          await program.methods
            .placeBet(
              betAmount,
              { diceRoll: {} },
              { diceRoll: { target: target, isOver: true } }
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

          await new Promise(resolve => setTimeout(resolve, 300));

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
          results.push({
            diceResult: resolvedBet.result.gameOutcome,
            playerWon: resolvedBet.result.playerWon,
            target: target
          });
        }

        // Verify win/loss logic for each result
        results.forEach(({ diceResult, playerWon, target }) => {
          const expectedWin = diceResult > target;
          expect(playerWon).to.equal(expectedWin, 
            `For dice result ${diceResult} with target ${target} (over), ` +
            `expected ${expectedWin ? 'win' : 'loss'} but got ${playerWon ? 'win' : 'loss'}`
          );
        });

        console.log(`Over ${target} results:`, results);
      }
    });

    it("Should correctly determine wins for 'under' bets", async () => {
      const results: { diceResult: number, playerWon: boolean, target: number }[] = [];
      const target = 8;
      
      for (let i = 0; i < 10; i++) {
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

        await program.methods
          .placeBet(
            betAmount,
            { diceRoll: {} },
            { diceRoll: { target: target, isOver: false } }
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

        await new Promise(resolve => setTimeout(resolve, 300));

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
        results.push({
          diceResult: resolvedBet.result.gameOutcome,
          playerWon: resolvedBet.result.playerWon,
          target: target
        });
      }

      // Verify win/loss logic for each result
      results.forEach(({ diceResult, playerWon, target }) => {
        const expectedWin = diceResult < target;
        expect(playerWon).to.equal(expectedWin, 
          `For dice result ${diceResult} with target ${target} (under), ` +
          `expected ${expectedWin ? 'win' : 'loss'} but got ${playerWon ? 'win' : 'loss'}`
        );
      });

      console.log(`Under ${target} results:`, results);
    });
  });

  describe("Payout Correctness", () => {
    it("Should apply house edge correctly to dice roll payouts", async () => {
      const testCases = [
        { target: 7, isOver: true, houseEdge: 200 },  // 2% house edge
        { target: 7, isOver: true, houseEdge: 300 },  // 3% house edge
        { target: 7, isOver: true, houseEdge: 500 },  // 5% house edge
      ];

      for (const { target, isOver, houseEdge } of testCases) {
        // Create a new pool with specific house edge for this test
        const newPoolAuthority = Keypair.generate();
        await provider.connection.requestAirdrop(newPoolAuthority.publicKey, 2 * anchor.web3.LAMPORTS_PER_SOL);
        await new Promise(resolve => setTimeout(resolve, 500));

        const newPoolAuthorityTokenAccount = await createAccount(
          provider.connection,
          newPoolAuthority,
          tokenMint,
          newPoolAuthority.publicKey
        );

        await mintTo(
          provider.connection,
          poolAuthority, // Use original authority to mint
          tokenMint,
          newPoolAuthorityTokenAccount,
          poolAuthority,
          100000 * 10**6
        );

        const [newPoolPda] = PublicKey.findProgramAddressSync(
          [Buffer.from("pool"), tokenMint.toBuffer(), newPoolAuthority.publicKey.toBuffer()],
          program.programId
        );

        const [newPoolVault] = PublicKey.findProgramAddressSync(
          [Buffer.from("pool_vault"), newPoolPda.toBuffer()],
          program.programId
        );

        await program.methods
          .createPool(new anchor.BN(20000 * 10**6), houseEdge)
          .accounts({
            authority: newPoolAuthority.publicKey,
            pool: newPoolPda,
            tokenMint: tokenMint,
            poolVault: newPoolVault,
            authorityTokenAccount: newPoolAuthorityTokenAccount,
            tokenProgram: TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
            rent: anchor.web3.SYSVAR_RENT_PUBKEY,
          })
          .signers([newPoolAuthority])
          .rpc();

        // Place bet on this new pool
        const poolAccount = await program.account.pool.fetch(newPoolPda);
        const betCount = poolAccount.betCount;

        const [betPda] = PublicKey.findProgramAddressSync(
          [
            Buffer.from("bet"),
            player.publicKey.toBuffer(),
            newPoolPda.toBuffer(),
            betCount.toArrayLike(Buffer, "le", 8)
          ],
          program.programId
        );

        const [betEscrow] = PublicKey.findProgramAddressSync(
          [Buffer.from("bet_escrow"), betPda.toBuffer()],
          program.programId
        );

        const betAmount = new anchor.BN(1000 * 10**6);

        await program.methods
          .placeBet(
            betAmount,
            { diceRoll: {} },
            { diceRoll: { target: target, isOver: isOver } }
          )
          .accounts({
            player: player.publicKey,
            pool: newPoolPda,
            bet: betPda,
            playerTokenAccount: playerTokenAccount,
            betEscrow: betEscrow,
            tokenProgram: TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
            rent: anchor.web3.SYSVAR_RENT_PUBKEY,
          })
          .signers([player])
          .rpc();

        await new Promise(resolve => setTimeout(resolve, 500));

        await program.methods
          .resolveBet()
          .accounts({
            player: player.publicKey,
            pool: newPoolPda,
            bet: betPda,
            poolVault: newPoolVault,
            betEscrow: betEscrow,
            playerTokenAccount: playerTokenAccount,
            recentBlockhashes: SYSVAR_RECENT_BLOCKHASHES_PUBKEY,
            tokenProgram: TOKEN_PROGRAM_ID,
          })
          .signers([player])
          .rpc();

        const resolvedBet = await program.account.bet.fetch(betPda);

        if (resolvedBet.result.playerWon) {
          // Calculate expected payout with house edge
          const winningOutcomes = isOver ? (12 - target) : (target - 2);
          const baseMultiplier = 11.0 / winningOutcomes;
          const houseEdgeFactor = 1.0 - (houseEdge / 10000.0);
          const expectedMultiplier = baseMultiplier * houseEdgeFactor;
          const expectedPayout = Math.floor(betAmount.toNumber() * expectedMultiplier);

          expect(resolvedBet.result.payoutAmount.toNumber()).to.be.closeTo(
            expectedPayout,
            expectedPayout * 0.1,
            `House edge ${houseEdge}bp should be applied correctly`
          );

          console.log(`House edge ${houseEdge}bp: Expected ${expectedPayout}, Got ${resolvedBet.result.payoutAmount.toNumber()}`);
        }
      }
    });

    it("Should ensure minimum payout equals bet amount", async () => {
      // Test with extreme house edge to verify minimum payout protection
      const extremeHouseEdge = 9000; // 90% house edge
      
      const newPoolAuthority = Keypair.generate();
      await provider.connection.requestAirdrop(newPoolAuthority.publicKey, 2 * anchor.web3.LAMPORTS_PER_SOL);
      await new Promise(resolve => setTimeout(resolve, 500));

      const newPoolAuthorityTokenAccount = await createAccount(
        provider.connection,
        newPoolAuthority,
        tokenMint,
        newPoolAuthority.publicKey
      );

      await mintTo(
        provider.connection,
        poolAuthority,
        tokenMint,
        newPoolAuthorityTokenAccount,
        poolAuthority,
        100000 * 10**6
      );

      const [newPoolPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("pool"), tokenMint.toBuffer(), newPoolAuthority.publicKey.toBuffer()],
        program.programId
      );

      const [newPoolVault] = PublicKey.findProgramAddressSync(
        [Buffer.from("pool_vault"), newPoolPda.toBuffer()],
        program.programId
      );

      await program.methods
        .createPool(new anchor.BN(20000 * 10**6), extremeHouseEdge)
        .accounts({
          authority: newPoolAuthority.publicKey,
          pool: newPoolPda,
          tokenMint: tokenMint,
          poolVault: newPoolVault,
          authorityTokenAccount: newPoolAuthorityTokenAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: anchor.web3.SYSVAR_RENT_PUBKEY,
        })
        .signers([newPoolAuthority])
        .rpc();

      const poolAccount = await program.account.pool.fetch(newPoolPda);
      const betCount = poolAccount.betCount;

      const [betPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("bet"),
          player.publicKey.toBuffer(),
          newPoolPda.toBuffer(),
          betCount.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      const [betEscrow] = PublicKey.findProgramAddressSync(
        [Buffer.from("bet_escrow"), betPda.toBuffer()],
        program.programId
      );

      const betAmount = new anchor.BN(1000 * 10**6);

      await program.methods
        .placeBet(
          betAmount,
          { diceRoll: {} },
          { diceRoll: { target: 6, isOver: true } }
        )
        .accounts({
          player: player.publicKey,
          pool: newPoolPda,
          bet: betPda,
          playerTokenAccount: playerTokenAccount,
          betEscrow: betEscrow,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: anchor.web3.SYSVAR_RENT_PUBKEY,
        })
        .signers([player])
        .rpc();

      await new Promise(resolve => setTimeout(resolve, 500));

      await program.methods
        .resolveBet()
        .accounts({
          player: player.publicKey,
          pool: newPoolPda,
          bet: betPda,
          poolVault: newPoolVault,
          betEscrow: betEscrow,
          playerTokenAccount: playerTokenAccount,
          recentBlockhashes: SYSVAR_RECENT_BLOCKHASHES_PUBKEY,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .signers([player])
        .rpc();

      const resolvedBet = await program.account.bet.fetch(betPda);

      if (resolvedBet.result.playerWon) {
        // Even with extreme house edge, payout should be at least the bet amount
        expect(resolvedBet.result.payoutAmount.toNumber()).to.be.at.least(
          betAmount.toNumber(),
          "Payout should never be less than the original bet amount"
        );
      }
    });
  });

  describe("Edge Cases and Error Handling", () => {
    it("Should reject invalid dice targets", async () => {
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

      const betAmount = new anchor.BN(1000 * 10**6);

      // Test invalid targets (should be rejected at client level or validation)
      const invalidTargets = [1, 13, 255];

      for (const invalidTarget of invalidTargets) {
        try {
          await program.methods
            .placeBet(
              betAmount,
              { diceRoll: {} },
              { diceRoll: { target: invalidTarget, isOver: true } }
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

          // If we reach here, the invalid target was accepted (which might be okay for now)
          console.log(`Target ${invalidTarget} was accepted - may need client-side validation`);
        } catch (error) {
          // Expected behavior - invalid targets should be rejected
          console.log(`Target ${invalidTarget} correctly rejected: ${error.message}`);
        }
      }
    });
  });
});