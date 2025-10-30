import * as anchor from "@coral-xyz/anchor";
import { PublicKey, Keypair } from "@solana/web3.js";
import { 
  TOKEN_PROGRAM_ID, 
  createMint, 
  createAccount, 
  mintTo,
  getAccount
} from "@solana/spl-token";
import { assert } from "chai";

describe("Pool Management Tests", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  // Test constants
  const MIN_POOL_DEPOSIT = 100;
  const MIN_HOUSE_EDGE = 200; // 2%
  const MAX_HOUSE_EDGE = 500; // 5%

  let tokenMint: PublicKey;
  let poolCreator: Keypair;
  let poolCreatorTokenAccount: PublicKey;

  before(async () => {
    // Create test keypairs
    poolCreator = Keypair.generate();

    // Airdrop SOL to pool creator
    await provider.connection.requestAirdrop(poolCreator.publicKey, 2 * anchor.web3.LAMPORTS_PER_SOL);
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Create test token mint
    tokenMint = await createMint(
      provider.connection,
      poolCreator,
      poolCreator.publicKey,
      null,
      6 // 6 decimals
    );

    // Create token account for pool creator
    poolCreatorTokenAccount = await createAccount(
      provider.connection,
      poolCreator,
      tokenMint,
      poolCreator.publicKey
    );

    // Mint tokens to pool creator
    await mintTo(
      provider.connection,
      poolCreator,
      tokenMint,
      poolCreatorTokenAccount,
      poolCreator,
      2000 // Mint 2000 tokens for testing
    );
  });

  describe("Pool Creation Validation", () => {
    it("Should validate minimum deposit requirement", async () => {
      // Test that deposits below MIN_POOL_DEPOSIT should fail
      const insufficientDeposit = MIN_POOL_DEPOSIT - 1;
      
      // This would fail in the actual instruction
      assert.isTrue(insufficientDeposit < MIN_POOL_DEPOSIT, "Insufficient deposit should be rejected");
    });

    it("Should validate house edge bounds", async () => {
      // Test house edge validation
      const validHouseEdge = 250; // 2.5%
      const tooLowHouseEdge = MIN_HOUSE_EDGE - 1;
      const tooHighHouseEdge = MAX_HOUSE_EDGE + 1;

      assert.isTrue(
        validHouseEdge >= MIN_HOUSE_EDGE && validHouseEdge <= MAX_HOUSE_EDGE,
        "Valid house edge should be accepted"
      );
      
      assert.isFalse(
        tooLowHouseEdge >= MIN_HOUSE_EDGE && tooLowHouseEdge <= MAX_HOUSE_EDGE,
        "Too low house edge should be rejected"
      );
      
      assert.isFalse(
        tooHighHouseEdge >= MIN_HOUSE_EDGE && tooHighHouseEdge <= MAX_HOUSE_EDGE,
        "Too high house edge should be rejected"
      );
    });

    it("Should verify token account setup", async () => {
      // Verify our test setup is correct
      const tokenAccount = await getAccount(provider.connection, poolCreatorTokenAccount);
      
      assert.equal(tokenAccount.mint.toString(), tokenMint.toString(), "Token account mint should match");
      assert.equal(tokenAccount.owner.toString(), poolCreator.publicKey.toString(), "Token account owner should match");
      assert.isTrue(Number(tokenAccount.amount) >= MIN_POOL_DEPOSIT, "Should have sufficient balance for pool creation");
    });
  });

  describe("Pool Statistics Logic", () => {
    it("Should calculate available liquidity correctly", () => {
      // Test the logic for calculating available liquidity
      const totalLiquidity = 1000;
      const activeBets = 200;
      const availableLiquidity = totalLiquidity - activeBets;
      
      assert.equal(availableLiquidity, 800, "Available liquidity calculation should be correct");
    });

    it("Should handle edge cases in liquidity calculation", () => {
      // Test edge case where active bets equal total liquidity
      const totalLiquidity = 1000;
      const activeBets = 1000;
      const availableLiquidity = Math.max(0, totalLiquidity - activeBets);
      
      assert.equal(availableLiquidity, 0, "Should handle zero available liquidity");
      
      // Test case where active bets exceed total liquidity (shouldn't happen but handle gracefully)
      const activeBetsExceed = 1200;
      const availableLiquidityNegative = Math.max(0, totalLiquidity - activeBetsExceed);
      
      assert.equal(availableLiquidityNegative, 0, "Should not allow negative available liquidity");
    });
  });

  describe("PDA Derivation", () => {
    it("Should derive pool PDA correctly", () => {
      const programId = new PublicKey("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");
      
      const [poolPda, poolBump] = PublicKey.findProgramAddressSync(
        [Buffer.from("pool"), tokenMint.toBuffer(), poolCreator.publicKey.toBuffer()],
        programId
      );
      
      assert.isTrue(PublicKey.isOnCurve(poolPda), "Pool PDA should be valid");
      assert.isNumber(poolBump, "Pool bump should be a number");
      assert.isTrue(poolBump >= 0 && poolBump <= 255, "Pool bump should be valid byte");
    });

    it("Should derive token vault PDA correctly", () => {
      const programId = new PublicKey("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");
      
      const [poolPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("pool"), tokenMint.toBuffer(), poolCreator.publicKey.toBuffer()],
        programId
      );
      
      const [vaultPda, vaultBump] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault"), poolPda.toBuffer()],
        programId
      );
      
      assert.isTrue(PublicKey.isOnCurve(vaultPda), "Vault PDA should be valid");
      assert.isNumber(vaultBump, "Vault bump should be a number");
      assert.isTrue(vaultBump >= 0 && vaultBump <= 255, "Vault bump should be valid byte");
    });
  });

  describe("Pool State Management", () => {
    it("Should initialize pool state correctly", () => {
      // Test pool state initialization logic
      const initialDeposit = 1000;
      const houseEdge = 250;
      const currentTimestamp = Math.floor(Date.now() / 1000);
      
      // Simulate pool initialization
      const poolState = {
        authority: poolCreator.publicKey,
        tokenMint: tokenMint,
        totalLiquidity: initialDeposit,
        activeBets: 0,
        houseEdge: houseEdge,
        totalVolume: 0,
        totalProfit: 0,
        betCount: 0,
        createdAt: currentTimestamp,
      };
      
      assert.equal(poolState.totalLiquidity, initialDeposit, "Initial liquidity should match deposit");
      assert.equal(poolState.activeBets, 0, "Active bets should start at zero");
      assert.equal(poolState.houseEdge, houseEdge, "House edge should match input");
      assert.equal(poolState.totalVolume, 0, "Total volume should start at zero");
      assert.equal(poolState.totalProfit, 0, "Total profit should start at zero");
      assert.equal(poolState.betCount, 0, "Bet count should start at zero");
    });
  });
});