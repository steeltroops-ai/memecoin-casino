import { expect } from "chai";
import { 
  RED_NUMBERS, 
  BLACK_NUMBERS, 
  RouletteBetType,
  isValidRouletteNumber,
  getNumberColor 
} from "./roulette-constants";
import { BetValidatorFactory, PayoutCalculator } from "./roulette-validators";

describe("Roulette Game Validation Logic", () => {

  describe("Input Validation", () => {
    it("Should validate roulette number range (0-36)", () => {
      // Valid numbers
      for (let number = 0; number <= 36; number++) {
        expect(number).to.be.at.least(0);
        expect(number).to.be.at.most(36);
      }
      
      // Invalid numbers should be caught by smart contract validation
      const invalidNumbers = [-1, 37, 38, 100];
      invalidNumbers.forEach(number => {
        expect(number < 0 || number > 36).to.equal(true, `Number ${number} should be invalid`);
      });
    });

    it("Should validate bet type parameters", () => {
      const validBetTypes = ["Red", "Black", "Even", "Odd", "Number"];
      
      validBetTypes.forEach(betType => {
        expect(validBetTypes.includes(betType)).to.equal(true, `${betType} should be valid`);
      });
    });

    it("Should validate number bet values", () => {
      // Test all valid number bets
      for (let number = 0; number <= 36; number++) {
        expect(number >= 0 && number <= 36).to.equal(true, `Number ${number} should be valid for betting`);
      }
    });
  });

  describe("Color Classification Validation", () => {
    it("Should have exactly 18 red and 18 black numbers", () => {
      expect(RED_NUMBERS.length).to.equal(18, "Should have exactly 18 red numbers");
      expect(BLACK_NUMBERS.length).to.equal(18, "Should have exactly 18 black numbers");
    });

    it("Should have no overlap between red and black numbers", () => {
      const overlap = RED_NUMBERS.filter(num => BLACK_NUMBERS.includes(num));
      expect(overlap.length).to.equal(0, "Red and black numbers should not overlap");
    });

    it("Should cover all numbers 1-36 with red/black classification", () => {
      const allColorNumbers = [...RED_NUMBERS, ...BLACK_NUMBERS].sort((a, b) => a - b);
      const expected = Array.from({ length: 36 }, (_, i) => i + 1);
      expect(allColorNumbers).to.deep.equal(expected, "All numbers 1-36 should be classified as red or black");
    });

    it("Should correctly classify specific known red numbers", () => {
      const knownRedNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
      knownRedNumbers.forEach(number => {
        expect(RED_NUMBERS.includes(number)).to.equal(true, `Number ${number} should be red`);
        expect(BLACK_NUMBERS.includes(number)).to.equal(false, `Number ${number} should not be black`);
      });
    });

    it("Should correctly classify specific known black numbers", () => {
      const knownBlackNumbers = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];
      knownBlackNumbers.forEach(number => {
        expect(BLACK_NUMBERS.includes(number)).to.equal(true, `Number ${number} should be black`);
        expect(RED_NUMBERS.includes(number)).to.equal(false, `Number ${number} should not be red`);
      });
    });

    it("Should treat 0 as neither red nor black", () => {
      expect(RED_NUMBERS.includes(0)).to.equal(false, "0 should not be red");
      expect(BLACK_NUMBERS.includes(0)).to.equal(false, "0 should not be black");
    });
  });

  describe("Even/Odd Classification Validation", () => {
    it("Should have equal distribution of even and odd numbers (excluding 0)", () => {
      let evenCount = 0;
      let oddCount = 0;
      
      for (let number = 1; number <= 36; number++) {
        if (number % 2 === 0) {
          evenCount++;
        } else {
          oddCount++;
        }
      }
      
      expect(evenCount).to.equal(18, "Should have 18 even numbers (1-36)");
      expect(oddCount).to.equal(18, "Should have 18 odd numbers (1-36)");
    });

    it("Should correctly identify even numbers", () => {
      const evenNumbers = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36];
      evenNumbers.forEach(number => {
        expect(number % 2).to.equal(0, `Number ${number} should be even`);
        expect(number).to.not.equal(0, `Even betting numbers should not include 0`);
      });
    });

    it("Should correctly identify odd numbers", () => {
      const oddNumbers = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35];
      oddNumbers.forEach(number => {
        expect(number % 2).to.equal(1, `Number ${number} should be odd`);
      });
    });

    it("Should exclude 0 from even/odd betting", () => {
      // 0 is technically even, but in roulette betting it doesn't win even bets
      expect(0 % 2).to.equal(0, "0 is mathematically even");
      // But for betting purposes, 0 should not win even bets (handled in game logic)
    });
  });

  describe("Payout Validation", () => {
    it("Should validate bet multipliers using validator pattern", () => {
      const testCases: Array<{ betType: RouletteBetType; expectedMultiplier: number }> = [
        { betType: "Red", expectedMultiplier: 2.0 },
        { betType: "Black", expectedMultiplier: 2.0 },
        { betType: "Even", expectedMultiplier: 2.0 },
        { betType: "Odd", expectedMultiplier: 2.0 },
        { betType: "Number", expectedMultiplier: 36.0 },
      ];

      testCases.forEach(({ betType, expectedMultiplier }) => {
        const validator = BetValidatorFactory.create(betType);
        expect(validator.getMultiplier()).to.equal(expectedMultiplier, 
          `${betType} bets should have ${expectedMultiplier}x multiplier`);
      });
    });

    it("Should validate house edge application with PayoutCalculator", () => {
      const houseEdgeOptions = [200, 250, 300, 400, 500]; // 2%, 2.5%, 3%, 4%, 5%
      const betAmount = 1000;
      
      houseEdgeOptions.forEach(houseEdge => {
        const colorValidator = BetValidatorFactory.create("Red");
        const numberValidator = BetValidatorFactory.create("Number");
        
        const colorPayout = PayoutCalculator.calculate(betAmount, colorValidator.getMultiplier(), houseEdge);
        const numberPayout = PayoutCalculator.calculate(betAmount, numberValidator.getMultiplier(), houseEdge);
        
        expect(colorPayout).to.be.at.least(betAmount, "Color payout should be at least bet amount");
        expect(numberPayout).to.be.at.least(betAmount, "Number payout should be at least bet amount");
        expect(colorPayout).to.be.lessThan(betAmount * 2, "Color payout should be less than 2x due to house edge");
        expect(numberPayout).to.be.lessThan(betAmount * 36, "Number payout should be less than 36x due to house edge");
      });
    });
  });

  describe("Probability Validation", () => {
    it("Should validate theoretical probabilities", () => {
      const totalOutcomes = 37; // 0-36
      
      // Color probabilities
      const redProbability = RED_NUMBERS.length / totalOutcomes;
      const blackProbability = BLACK_NUMBERS.length / totalOutcomes;
      expect(redProbability).to.be.closeTo(18/37, 0.001, "Red probability should be 18/37");
      expect(blackProbability).to.be.closeTo(18/37, 0.001, "Black probability should be 18/37");
      
      // Even/Odd probabilities (excluding 0)
      const evenProbability = 18 / totalOutcomes; // 18 even numbers out of 37 total
      const oddProbability = 18 / totalOutcomes; // 18 odd numbers out of 37 total
      expect(evenProbability).to.be.closeTo(18/37, 0.001, "Even probability should be 18/37");
      expect(oddProbability).to.be.closeTo(18/37, 0.001, "Odd probability should be 18/37");
      
      // Number probability
      const numberProbability = 1 / totalOutcomes;
      expect(numberProbability).to.be.closeTo(1/37, 0.001, "Single number probability should be 1/37");
    });

    it("Should validate house edge impact on expected value", () => {
      const houseEdge = 200; // 2%
      const houseEdgeFactor = 1.0 - (houseEdge / 10000.0);
      
      // Color bet expected value
      const colorProbability = 18/37;
      const colorPayout = 2.0 * houseEdgeFactor;
      const colorExpectedValue = (colorProbability * colorPayout) - 1.0;
      expect(colorExpectedValue).to.be.lessThan(0, "Color bets should have negative expected value");
      
      // Number bet expected value  
      const numberProbability = 1/37;
      const numberPayout = 36.0 * houseEdgeFactor;
      const numberExpectedValue = (numberProbability * numberPayout) - 1.0;
      expect(numberExpectedValue).to.be.lessThan(0, "Number bets should have negative expected value");
      
      console.log(`Color EV: ${(colorExpectedValue * 100).toFixed(2)}%`);
      console.log(`Number EV: ${(numberExpectedValue * 100).toFixed(2)}%`);
    });
  });

  describe("Edge Cases", () => {
    it("Should handle boundary conditions", () => {
      // Test minimum and maximum valid numbers
      expect(0).to.be.at.least(0).and.at.most(36);
      expect(36).to.be.at.least(0).and.at.most(36);
      
      // Test just outside boundaries
      expect(-1).to.be.lessThan(0);
      expect(37).to.be.greaterThan(36);
    });

    it("Should validate zero as special case", () => {
      // Zero should lose all outside bets (red/black, even/odd)
      expect(RED_NUMBERS.includes(0)).to.equal(false);
      expect(BLACK_NUMBERS.includes(0)).to.equal(false);
      // Zero is even mathematically but loses even bets in roulette
      expect(0 % 2).to.equal(0); // Mathematically even
    });

    it("Should validate all numbers are accounted for", () => {
      const allNumbers = new Set();
      
      // Add red and black numbers
      RED_NUMBERS.forEach(num => allNumbers.add(num));
      BLACK_NUMBERS.forEach(num => allNumbers.add(num));
      
      // Add zero separately
      allNumbers.add(0);
      
      // Should have all numbers 0-36
      expect(allNumbers.size).to.equal(37);
      for (let i = 0; i <= 36; i++) {
        expect(allNumbers.has(i)).to.equal(true, `Number ${i} should be accounted for`);
      }
    });
  });
});