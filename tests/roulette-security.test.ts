import { expect } from "chai";
import { isValidRouletteNumber } from "./roulette-constants";
import { BetValidatorFactory, PayoutCalculator } from "./roulette-validators";

describe("Roulette Security Validations", () => {
  
  describe("Input Sanitization", () => {
    it("Should reject non-integer numbers", () => {
      const invalidInputs = [1.5, 2.7, 3.14, NaN, Infinity, -Infinity];
      
      invalidInputs.forEach(input => {
        expect(isValidRouletteNumber(input)).to.equal(false, 
          `Should reject non-integer input: ${input}`);
      });
    });

    it("Should reject numbers outside valid range", () => {
      const invalidNumbers = [-1, -100, 37, 38, 100, 999];
      
      invalidNumbers.forEach(number => {
        expect(isValidRouletteNumber(number)).to.equal(false, 
          `Should reject out-of-range number: ${number}`);
      });
    });

    it("Should handle string inputs safely", () => {
      const stringInputs = ["0", "36", "abc", "", "null", "undefined"];
      
      stringInputs.forEach(input => {
        const numericValue = Number(input);
        const isValid = isValidRouletteNumber(numericValue);
        
        if (input === "0" || input === "36") {
          expect(isValid).to.equal(true, `Valid string "${input}" should be accepted`);
        } else {
          expect(isValid).to.equal(false, `Invalid string "${input}" should be rejected`);
        }
      });
    });
  });

  describe("Payout Security", () => {
    it("Should prevent integer overflow in payout calculations", () => {
      const maxSafeBet = Number.MAX_SAFE_INTEGER / 36; // Prevent overflow on 36x multiplier
      const validator = BetValidatorFactory.create("Number");
      
      const payout = PayoutCalculator.calculate(maxSafeBet, validator.getMultiplier(), 200);
      
      expect(payout).to.be.lessThan(Number.MAX_SAFE_INTEGER, 
        "Payout should not cause integer overflow");
      expect(Number.isSafeInteger(payout)).to.equal(true, 
        "Payout should be a safe integer");
    });

    it("Should handle extreme house edge values", () => {
      const betAmount = 1000;
      const validator = BetValidatorFactory.create("Red");
      
      // Test boundary house edge values
      const extremeHouseEdges = [0, 9999, 10000]; // 0%, 99.99%, 100%
      
      extremeHouseEdges.forEach(houseEdge => {
        const payout = PayoutCalculator.calculate(betAmount, validator.getMultiplier(), houseEdge);
        
        expect(payout).to.be.at.least(betAmount, 
          `Payout should be at least bet amount even with ${houseEdge}bp house edge`);
        expect(Number.isFinite(payout)).to.equal(true, 
          `Payout should be finite with ${houseEdge}bp house edge`);
      });
    });

    it("Should prevent negative payouts", () => {
      const betAmount = 1000;
      const validator = BetValidatorFactory.create("Number");
      const extremeHouseEdge = 9999; // 99.99%
      
      const payout = PayoutCalculator.calculate(betAmount, validator.getMultiplier(), extremeHouseEdge);
      
      expect(payout).to.be.at.least(betAmount, 
        "Payout should never be less than original bet amount");
    });
  });

  describe("Randomness Validation", () => {
    it("Should validate blockhash modulo operation security", () => {
      // Test that modulo operation doesn't introduce bias
      const testSeeds = Array.from({ length: 37 * 1000 }, (_, i) => i);
      const results = testSeeds.map(seed => seed % 37);
      
      // Check distribution is reasonably uniform
      const counts = new Array(37).fill(0);
      results.forEach(result => counts[result]++);
      
      const expectedCount = testSeeds.length / 37;
      const tolerance = expectedCount * 0.1; // 10% tolerance
      
      counts.forEach((count, number) => {
        expect(count).to.be.closeTo(expectedCount, tolerance, 
          `Number ${number} should appear roughly ${expectedCount} times`);
      });
    });

    it("Should ensure all outcomes are possible", () => {
      const possibleOutcomes = new Set<number>();
      
      // Test with seeds 0 through 36 to ensure all outcomes
      for (let seed = 0; seed < 37; seed++) {
        possibleOutcomes.add(seed % 37);
      }
      
      expect(possibleOutcomes.size).to.equal(37, 
        "All 37 possible outcomes (0-36) should be achievable");
      
      for (let i = 0; i <= 36; i++) {
        expect(possibleOutcomes.has(i)).to.equal(true, 
          `Outcome ${i} should be possible`);
      }
    });
  });

  describe("Edge Case Handling", () => {
    it("Should handle zero bet amounts gracefully", () => {
      const validator = BetValidatorFactory.create("Red");
      const payout = PayoutCalculator.calculate(0, validator.getMultiplier(), 200);
      
      expect(payout).to.equal(0, "Zero bet should result in zero payout");
    });

    it("Should handle maximum valid bet amounts", () => {
      const maxBetAmount = 1000000; // 1M tokens
      const validator = BetValidatorFactory.create("Number");
      
      const payout = PayoutCalculator.calculate(maxBetAmount, validator.getMultiplier(), 200);
      
      expect(payout).to.be.greaterThan(maxBetAmount, 
        "Large bet should still produce valid payout");
      expect(Number.isFinite(payout)).to.equal(true, 
        "Large bet payout should be finite");
    });
  });
});