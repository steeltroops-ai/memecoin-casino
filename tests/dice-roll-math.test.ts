import { expect } from "chai";
import { it } from "node:test";
import { it } from "node:test";
import { describe } from "node:test";
import { it } from "node:test";
import { it } from "node:test";
import { it } from "node:test";
import { describe } from "node:test";
import { it } from "node:test";
import { it } from "node:test";
import { describe } from "node:test";
import { it } from "node:test";
import { it } from "node:test";
import { describe } from "node:test";
import { it } from "node:test";
import { it } from "node:test";
import { describe } from "node:test";
import { describe } from "node:test";

describe("Dice Roll Mathematical Logic", () => {
  
  // Simulate the dice roll calculation from the smart contract
  function calculateDiceResult(randomSeed: number): number {
    return (randomSeed % 11) + 2; // 2-12
  }

  // Simulate the win/loss determination
  function determineWin(diceResult: number, target: number, isOver: boolean): boolean {
    if (isOver) {
      return diceResult > target;
    } else {
      return diceResult < target;
    }
  }

  // Simulate the odds calculation
  function calculateOdds(target: number, isOver: boolean): number {
    const winningOutcomes = isOver ? (12 - target) : (target - 2);
    return 11.0 / winningOutcomes; // Total outcomes / winning outcomes
  }

  // Simulate payout calculation with house edge
  function calculatePayout(betAmount: number, target: number, isOver: boolean, houseEdgeBp: number): number {
    const baseMultiplier = calculateOdds(target, isOver);
    const houseEdgeFactor = 1.0 - (houseEdgeBp / 10000.0);
    const finalMultiplier = baseMultiplier * houseEdgeFactor;
    const payout = Math.floor(betAmount * finalMultiplier);
    return Math.max(payout, betAmount); // Ensure minimum payout equals bet amount
  }

  describe("Dice Result Calculation", () => {
    it("Should generate results in range 2-12 using blockhash % 11 + 2", () => {
      const testCases = [
        { seed: 0, expected: 2 },    // 0 % 11 + 2 = 2
        { seed: 1, expected: 3 },    // 1 % 11 + 2 = 3
        { seed: 10, expected: 12 },  // 10 % 11 + 2 = 12
        { seed: 11, expected: 2 },   // 11 % 11 + 2 = 2
        { seed: 22, expected: 2 },   // 22 % 11 + 2 = 2
        { seed: 33, expected: 2 },   // 33 % 11 + 2 = 2
        { seed: 45, expected: 3 },   // 45 % 11 + 2 = 3
        { seed: 999, expected: 11 }, // 999 % 11 + 2 = 11 (999 % 11 = 9, 9 + 2 = 11)
      ];

      testCases.forEach(({ seed, expected }) => {
        const result = calculateDiceResult(seed);
        expect(result).to.equal(expected, `For seed ${seed}, expected ${expected} but got ${result}`);
      });
    });

    it("Should produce all possible outcomes 2-12", () => {
      const results = new Set<number>();
      
      // Test with seeds 0-10 to get all possible outcomes
      for (let seed = 0; seed < 11; seed++) {
        results.add(calculateDiceResult(seed));
      }

      expect(results.size).to.equal(11, "Should produce all 11 possible outcomes");
      expect(Array.from(results).sort((a, b) => a - b)).to.deep.equal([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    });
  });

  describe("Win/Loss Determination", () => {
    it("Should correctly determine wins for 'over' bets", () => {
      const testCases = [
        { diceResult: 8, target: 7, isOver: true, expectedWin: true },   // 8 > 7
        { diceResult: 7, target: 7, isOver: true, expectedWin: false },  // 7 not > 7
        { diceResult: 6, target: 7, isOver: true, expectedWin: false },  // 6 not > 7
        { diceResult: 12, target: 11, isOver: true, expectedWin: true }, // 12 > 11
        { diceResult: 11, target: 11, isOver: true, expectedWin: false }, // 11 not > 11
      ];

      testCases.forEach(({ diceResult, target, isOver, expectedWin }) => {
        const result = determineWin(diceResult, target, isOver);
        expect(result).to.equal(expectedWin, 
          `Dice ${diceResult} over ${target} should ${expectedWin ? 'win' : 'lose'}`);
      });
    });

    it("Should correctly determine wins for 'under' bets", () => {
      const testCases = [
        { diceResult: 6, target: 7, isOver: false, expectedWin: true },  // 6 < 7
        { diceResult: 7, target: 7, isOver: false, expectedWin: false }, // 7 not < 7
        { diceResult: 8, target: 7, isOver: false, expectedWin: false }, // 8 not < 7
        { diceResult: 2, target: 3, isOver: false, expectedWin: true },  // 2 < 3
        { diceResult: 3, target: 3, isOver: false, expectedWin: false }, // 3 not < 3
      ];

      testCases.forEach(({ diceResult, target, isOver, expectedWin }) => {
        const result = determineWin(diceResult, target, isOver);
        expect(result).to.equal(expectedWin, 
          `Dice ${diceResult} under ${target} should ${expectedWin ? 'win' : 'lose'}`);
      });
    });
  });

  describe("Variable Odds Calculation", () => {
    it("Should calculate correct odds for 'over' bets", () => {
      const testCases = [
        { target: 2, expectedWinningOutcomes: 10, expectedOdds: 1.1 },   // over 2: 3,4,5,6,7,8,9,10,11,12 = 10 outcomes, 11/10 = 1.1
        { target: 6, expectedWinningOutcomes: 6, expectedOdds: 11/6 },   // over 6: 7,8,9,10,11,12 = 6 outcomes, 11/6 ≈ 1.83
        { target: 7, expectedWinningOutcomes: 5, expectedOdds: 11/5 },   // over 7: 8,9,10,11,12 = 5 outcomes, 11/5 = 2.2
        { target: 10, expectedWinningOutcomes: 2, expectedOdds: 11/2 },  // over 10: 11,12 = 2 outcomes, 11/2 = 5.5
        { target: 11, expectedWinningOutcomes: 1, expectedOdds: 11/1 },  // over 11: 12 = 1 outcome, 11/1 = 11
      ];

      testCases.forEach(({ target, expectedWinningOutcomes, expectedOdds }) => {
        const odds = calculateOdds(target, true);
        expect(odds).to.be.closeTo(expectedOdds, 0.01, 
          `Odds for 'over ${target}' should be ${expectedOdds.toFixed(2)}`);
        
        // Verify the winning outcomes calculation
        const actualWinningOutcomes = 12 - target;
        expect(actualWinningOutcomes).to.equal(expectedWinningOutcomes, 
          `Winning outcomes for 'over ${target}' should be ${expectedWinningOutcomes}`);
      });
    });

    it("Should calculate correct odds for 'under' bets", () => {
      const testCases = [
        { target: 12, expectedWinningOutcomes: 10, expectedOdds: 1.1 },  // under 12: 2,3,4,5,6,7,8,9,10,11 = 10 outcomes, 11/10 = 1.1
        { target: 8, expectedWinningOutcomes: 6, expectedOdds: 11/6 },   // under 8: 2,3,4,5,6,7 = 6 outcomes, 11/6 ≈ 1.83
        { target: 7, expectedWinningOutcomes: 5, expectedOdds: 11/5 },   // under 7: 2,3,4,5,6 = 5 outcomes, 11/5 = 2.2
        { target: 4, expectedWinningOutcomes: 2, expectedOdds: 11/2 },   // under 4: 2,3 = 2 outcomes, 11/2 = 5.5
        { target: 3, expectedWinningOutcomes: 1, expectedOdds: 11/1 },   // under 3: 2 = 1 outcome, 11/1 = 11
      ];

      testCases.forEach(({ target, expectedWinningOutcomes, expectedOdds }) => {
        const odds = calculateOdds(target, false);
        expect(odds).to.be.closeTo(expectedOdds, 0.01, 
          `Odds for 'under ${target}' should be ${expectedOdds.toFixed(2)}`);
        
        // Verify the winning outcomes calculation
        const actualWinningOutcomes = target - 2;
        expect(actualWinningOutcomes).to.equal(expectedWinningOutcomes, 
          `Winning outcomes for 'under ${target}' should be ${expectedWinningOutcomes}`);
      });
    });
  });

  describe("Payout Calculation with House Edge", () => {
    it("Should apply house edge correctly to payouts", () => {
      const testCases = [
        { target: 7, isOver: true, houseEdge: 200, betAmount: 1000 }, // 2% house edge
        { target: 7, isOver: true, houseEdge: 300, betAmount: 1000 }, // 3% house edge
        { target: 7, isOver: true, houseEdge: 500, betAmount: 1000 }, // 5% house edge
      ];

      testCases.forEach(({ target, isOver, houseEdge, betAmount }) => {
        const payout = calculatePayout(betAmount, target, isOver, houseEdge);
        
        // Calculate expected payout
        const baseOdds = calculateOdds(target, isOver);
        const houseEdgeFactor = 1.0 - (houseEdge / 10000.0);
        const expectedMultiplier = baseOdds * houseEdgeFactor;
        const expectedPayout = Math.floor(betAmount * expectedMultiplier);
        const finalExpectedPayout = Math.max(expectedPayout, betAmount);

        expect(payout).to.equal(finalExpectedPayout, 
          `Payout with ${houseEdge}bp house edge should be ${finalExpectedPayout}`);

        console.log(`Target: ${target}, Over: ${isOver}, House Edge: ${houseEdge}bp`);
        console.log(`  Base odds: ${baseOdds.toFixed(2)}x`);
        console.log(`  After house edge: ${expectedMultiplier.toFixed(2)}x`);
        console.log(`  Payout: ${payout} (bet: ${betAmount})`);
      });
    });

    it("Should ensure minimum payout equals bet amount", () => {
      const extremeHouseEdge = 9500; // 95% house edge
      const betAmount = 1000;
      const target = 7;
      const isOver = true;

      const payout = calculatePayout(betAmount, target, isOver, extremeHouseEdge);
      
      expect(payout).to.be.at.least(betAmount, 
        "Even with extreme house edge, payout should be at least the bet amount");
    });

    it("Should handle zero house edge correctly", () => {
      const zeroHouseEdge = 0;
      const betAmount = 1000;
      const target = 7;
      const isOver = true;

      const payout = calculatePayout(betAmount, target, isOver, zeroHouseEdge);
      const expectedPayout = Math.floor(betAmount * calculateOdds(target, isOver));
      
      expect(payout).to.equal(expectedPayout, 
        "With zero house edge, payout should equal base odds");
    });
  });

  describe("Probability Distribution", () => {
    it("Should have uniform distribution for dice results", () => {
      const results: number[] = [];
      const iterations = 11000; // Multiple of 11 for even distribution

      // Simulate many dice rolls
      for (let i = 0; i < iterations; i++) {
        const randomSeed = Math.floor(Math.random() * 1000000);
        results.push(calculateDiceResult(randomSeed));
      }

      // Count occurrences of each outcome
      const counts: { [key: number]: number } = {};
      for (let i = 2; i <= 12; i++) {
        counts[i] = 0;
      }

      results.forEach(result => {
        counts[result]++;
      });

      // Each outcome should appear roughly the same number of times
      const expectedCount = iterations / 11;
      const tolerance = expectedCount * 0.1; // 10% tolerance

      for (let i = 2; i <= 12; i++) {
        expect(counts[i]).to.be.closeTo(expectedCount, tolerance, 
          `Outcome ${i} should appear roughly ${expectedCount} times`);
      }

      console.log("Distribution of dice results:");
      for (let i = 2; i <= 12; i++) {
        console.log(`  ${i}: ${counts[i]} times (${(counts[i]/iterations*100).toFixed(1)}%)`);
      }
    });

    it("Should validate probability calculations", () => {
      // Test that our probability calculations are mathematically correct
      const testCases = [
        { target: 6, isOver: true },   // over 6: should win ~54.5% of the time (6/11)
        { target: 7, isOver: true },   // over 7: should win ~45.5% of the time (5/11)
        { target: 7, isOver: false },  // under 7: should win ~45.5% of the time (5/11)
        { target: 8, isOver: false },  // under 8: should win ~54.5% of the time (6/11)
      ];

      testCases.forEach(({ target, isOver }) => {
        let wins = 0;
        const trials = 11000;

        for (let i = 0; i < trials; i++) {
          const diceResult = calculateDiceResult(i);
          if (determineWin(diceResult, target, isOver)) {
            wins++;
          }
        }

        const actualWinRate = wins / trials;
        const expectedWinningOutcomes = isOver ? (12 - target) : (target - 2);
        const expectedWinRate = expectedWinningOutcomes / 11;

        expect(actualWinRate).to.be.closeTo(expectedWinRate, 0.02, 
          `Win rate for ${isOver ? 'over' : 'under'} ${target} should be ~${(expectedWinRate*100).toFixed(1)}%`);

        console.log(`${isOver ? 'Over' : 'Under'} ${target}: ${(actualWinRate*100).toFixed(1)}% win rate ` +
                   `(expected ${(expectedWinRate*100).toFixed(1)}%)`);
      });
    });
  });
});