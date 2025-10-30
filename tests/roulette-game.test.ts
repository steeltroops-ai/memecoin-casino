import { expect } from "chai";
import { RED_NUMBERS, BLACK_NUMBERS, RouletteBetType } from "./roulette-constants";
import { BetValidatorFactory, PayoutCalculator } from "./roulette-validators";

describe("Roulette Game Mathematical Logic", () => {
  
  // Simulate the roulette result calculation from the smart contract
  function calculateRouletteResult(randomSeed: number): number {
    return randomSeed % 37; // 0-36
  }

  // Simulate win/loss determination for different bet types
  function determineWin(rouletteResult: number, betType: string, value?: number): boolean {
    switch (betType) {
      case "Red":
        return RED_NUMBERS.includes(rouletteResult);
      case "Black":
        return BLACK_NUMBERS.includes(rouletteResult);
      case "Even":
        return rouletteResult !== 0 && rouletteResult % 2 === 0;
      case "Odd":
        return rouletteResult % 2 === 1;
      case "Number":
        return rouletteResult === value;
      default:
        throw new Error(`Unknown bet type: ${betType}`);
    }
  }

  // Simulate payout calculation with house edge
  function calculatePayout(betAmount: number, betType: string, houseEdgeBp: number): number {
    let baseMultiplier: number;
    
    switch (betType) {
      case "Red":
      case "Black":
      case "Even":
      case "Odd":
        baseMultiplier = 2.0;
        break;
      case "Number":
        baseMultiplier = 36.0;
        break;
      default:
        throw new Error(`Unknown bet type: ${betType}`);
    }

    // Apply house edge (reduce payout by house edge percentage)
    const houseEdgeFactor = 1.0 - (houseEdgeBp / 10000.0);
    const finalMultiplier = baseMultiplier * houseEdgeFactor;
    const payout = Math.floor(betAmount * finalMultiplier);
    
    // Ensure payout is at least the original bet amount for wins
    return Math.max(payout, betAmount);
  }

  describe("Roulette Result Calculation", () => {
    it("Should generate results in range 0-36 using blockhash % 37", () => {
      const testCases = [
        { seed: 0, expected: 0 },    // 0 % 37 = 0
        { seed: 1, expected: 1 },    // 1 % 37 = 1
        { seed: 36, expected: 36 },  // 36 % 37 = 36
        { seed: 37, expected: 0 },   // 37 % 37 = 0
        { seed: 73, expected: 36 },  // 73 % 37 = 36
        { seed: 74, expected: 0 },   // 74 % 37 = 0
        { seed: 999, expected: 999 % 37 }, // 999 % 37 = 1
      ];

      testCases.forEach(({ seed, expected }) => {
        const result = calculateRouletteResult(seed);
        expect(result).to.equal(expected, `For seed ${seed}, expected ${expected} but got ${result}`);
      });
    });

    it("Should produce all possible outcomes 0-36", () => {
      const results = new Set<number>();
      
      // Test with seeds 0-36 to get all possible outcomes
      for (let seed = 0; seed < 37; seed++) {
        results.add(calculateRouletteResult(seed));
      }

      expect(results.size).to.equal(37, "Should produce all 37 possible outcomes");
      expect(Array.from(results).sort((a, b) => a - b)).to.deep.equal(
        Array.from({ length: 37 }, (_, i) => i)
      );
    });
  });

  describe("Red/Black Bet Logic", () => {
    it("Should correctly identify red numbers", () => {
      RED_NUMBERS.forEach(number => {
        const isRed = determineWin(number, "Red");
        expect(isRed).to.equal(true, `Number ${number} should be red`);
        
        const isBlack = determineWin(number, "Black");
        expect(isBlack).to.equal(false, `Number ${number} should not be black`);
      });
    });

    it("Should correctly identify black numbers", () => {
      BLACK_NUMBERS.forEach(number => {
        const isBlack = determineWin(number, "Black");
        expect(isBlack).to.equal(true, `Number ${number} should be black`);
        
        const isRed = determineWin(number, "Red");
        expect(isRed).to.equal(false, `Number ${number} should not be red`);
      });
    });

    it("Should treat 0 as neither red nor black", () => {
      const isRed = determineWin(0, "Red");
      const isBlack = determineWin(0, "Black");
      
      expect(isRed).to.equal(false, "0 should not be red");
      expect(isBlack).to.equal(false, "0 should not be black");
    });

    it("Should have correct number of red and black numbers", () => {
      expect(RED_NUMBERS.length).to.equal(18, "Should have 18 red numbers");
      expect(BLACK_NUMBERS.length).to.equal(18, "Should have 18 black numbers");
      
      // Verify no overlap
      const overlap = RED_NUMBERS.filter(num => BLACK_NUMBERS.includes(num));
      expect(overlap.length).to.equal(0, "Red and black numbers should not overlap");
      
      // Verify all numbers 1-36 are covered
      const allNumbers = [...RED_NUMBERS, ...BLACK_NUMBERS].sort((a, b) => a - b);
      expect(allNumbers).to.deep.equal(Array.from({ length: 36 }, (_, i) => i + 1));
    });
  });

  describe("Even/Odd Bet Logic", () => {
    it("Should correctly identify even numbers (excluding 0)", () => {
      const evenNumbers = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36];
      
      evenNumbers.forEach(number => {
        const isEven = determineWin(number, "Even");
        expect(isEven).to.equal(true, `Number ${number} should be even`);
        
        const isOdd = determineWin(number, "Odd");
        expect(isOdd).to.equal(false, `Number ${number} should not be odd`);
      });
    });

    it("Should correctly identify odd numbers", () => {
      const oddNumbers = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35];
      
      oddNumbers.forEach(number => {
        const isOdd = determineWin(number, "Odd");
        expect(isOdd).to.equal(true, `Number ${number} should be odd`);
        
        const isEven = determineWin(number, "Even");
        expect(isEven).to.equal(false, `Number ${number} should not be even`);
      });
    });

    it("Should treat 0 as neither even nor odd for betting purposes", () => {
      const isEven = determineWin(0, "Even");
      const isOdd = determineWin(0, "Odd");
      
      expect(isEven).to.equal(false, "0 should not win even bets");
      expect(isOdd).to.equal(false, "0 should not win odd bets");
    });
  });

  describe("Number Bet Logic", () => {
    it("Should correctly identify winning number bets", () => {
      for (let number = 0; number <= 36; number++) {
        const isWin = determineWin(number, "Number", number);
        expect(isWin).to.equal(true, `Number ${number} should win when betting on ${number}`);
        
        // Test that other numbers don't win
        const otherNumber = (number + 1) % 37;
        const isLoss = determineWin(otherNumber, "Number", number);
        expect(isLoss).to.equal(false, `Number ${otherNumber} should not win when betting on ${number}`);
      }
    });

    it("Should handle all valid number bets (0-36)", () => {
      const validNumbers = Array.from({ length: 37 }, (_, i) => i);
      
      validNumbers.forEach(number => {
        // This should not throw an error
        const result = determineWin(number, "Number", number);
        expect(result).to.equal(true, `Should be able to bet on number ${number}`);
      });
    });
  });

  describe("Payout Calculations", () => {
    it("Should calculate correct payouts for color bets (2x)", () => {
      const testCases = [
        { betAmount: 1000, houseEdge: 200 }, // 2% house edge
        { betAmount: 500, houseEdge: 300 },  // 3% house edge
        { betAmount: 2000, houseEdge: 500 }, // 5% house edge
      ];

      testCases.forEach(({ betAmount, houseEdge }) => {
        const redPayout = calculatePayout(betAmount, "Red", houseEdge);
        const blackPayout = calculatePayout(betAmount, "Black", houseEdge);
        
        // Calculate expected payout
        const houseEdgeFactor = 1.0 - (houseEdge / 10000.0);
        const expectedMultiplier = 2.0 * houseEdgeFactor;
        const expectedPayout = Math.max(Math.floor(betAmount * expectedMultiplier), betAmount);
        
        expect(redPayout).to.equal(expectedPayout, `Red payout should be ${expectedPayout}`);
        expect(blackPayout).to.equal(expectedPayout, `Black payout should be ${expectedPayout}`);
        
        console.log(`Bet: ${betAmount}, House Edge: ${houseEdge}bp, Color Payout: ${redPayout}`);
      });
    });

    it("Should calculate correct payouts for even/odd bets (2x)", () => {
      const betAmount = 1000;
      const houseEdge = 200; // 2%
      
      const evenPayout = calculatePayout(betAmount, "Even", houseEdge);
      const oddPayout = calculatePayout(betAmount, "Odd", houseEdge);
      
      const expectedPayout = Math.floor(betAmount * 2.0 * 0.98); // 2x with 2% house edge
      
      expect(evenPayout).to.equal(expectedPayout, `Even payout should be ${expectedPayout}`);
      expect(oddPayout).to.equal(expectedPayout, `Odd payout should be ${expectedPayout}`);
    });

    it("Should calculate correct payouts for number bets (36x)", () => {
      const testCases = [
        { betAmount: 100, houseEdge: 200 },  // 2% house edge
        { betAmount: 250, houseEdge: 300 },  // 3% house edge
        { betAmount: 500, houseEdge: 500 },  // 5% house edge
      ];

      testCases.forEach(({ betAmount, houseEdge }) => {
        const numberPayout = calculatePayout(betAmount, "Number", houseEdge);
        
        // Calculate expected payout
        const houseEdgeFactor = 1.0 - (houseEdge / 10000.0);
        const expectedMultiplier = 36.0 * houseEdgeFactor;
        const expectedPayout = Math.max(Math.floor(betAmount * expectedMultiplier), betAmount);
        
        expect(numberPayout).to.equal(expectedPayout, `Number payout should be ${expectedPayout}`);
        
        console.log(`Bet: ${betAmount}, House Edge: ${houseEdge}bp, Number Payout: ${numberPayout}`);
      });
    });

    it("Should ensure minimum payout equals bet amount", () => {
      const extremeHouseEdge = 9500; // 95% house edge
      const betAmount = 1000;
      
      const colorPayout = calculatePayout(betAmount, "Red", extremeHouseEdge);
      const numberPayout = calculatePayout(betAmount, "Number", extremeHouseEdge);
      
      expect(colorPayout).to.be.at.least(betAmount, 
        "Even with extreme house edge, color payout should be at least the bet amount");
      expect(numberPayout).to.be.at.least(betAmount, 
        "Even with extreme house edge, number payout should be at least the bet amount");
    });

    it("Should handle zero house edge correctly", () => {
      const zeroHouseEdge = 0;
      const betAmount = 1000;
      
      const colorPayout = calculatePayout(betAmount, "Red", zeroHouseEdge);
      const numberPayout = calculatePayout(betAmount, "Number", zeroHouseEdge);
      
      expect(colorPayout).to.equal(betAmount * 2, "Color payout with zero house edge should be 2x");
      expect(numberPayout).to.equal(betAmount * 36, "Number payout with zero house edge should be 36x");
    });
  });

  describe("Probability Analysis", () => {
    it("Should have correct theoretical probabilities", () => {
      const totalOutcomes = 37;
      
      // Color bets: 18 winning numbers out of 37
      const colorProbability = 18 / totalOutcomes;
      expect(colorProbability).to.be.closeTo(0.4865, 0.0001, "Color bet probability should be ~48.65%");
      
      // Even/Odd bets: 18 winning numbers out of 37 (0 doesn't count)
      const evenOddProbability = 18 / totalOutcomes;
      expect(evenOddProbability).to.be.closeTo(0.4865, 0.0001, "Even/Odd bet probability should be ~48.65%");
      
      // Number bets: 1 winning number out of 37
      const numberProbability = 1 / totalOutcomes;
      expect(numberProbability).to.be.closeTo(0.027, 0.001, "Number bet probability should be ~2.7%");
      
      console.log(`Color/Even-Odd probability: ${(colorProbability * 100).toFixed(2)}%`);
      console.log(`Number probability: ${(numberProbability * 100).toFixed(2)}%`);
    });

    it("Should validate win rates through simulation", () => {
      const trials = 37000; // Multiple of 37 for even distribution
      const testCases = [
        { betType: "Red", expectedWinRate: 18/37 },
        { betType: "Black", expectedWinRate: 18/37 },
        { betType: "Even", expectedWinRate: 18/37 },
        { betType: "Odd", expectedWinRate: 18/37 },
      ];

      testCases.forEach(({ betType, expectedWinRate }) => {
        let wins = 0;
        
        for (let i = 0; i < trials; i++) {
          const rouletteResult = calculateRouletteResult(i);
          if (determineWin(rouletteResult, betType)) {
            wins++;
          }
        }
        
        const actualWinRate = wins / trials;
        const tolerance = 0.01; // 1% tolerance
        
        expect(actualWinRate).to.be.closeTo(expectedWinRate, tolerance, 
          `${betType} win rate should be ~${(expectedWinRate*100).toFixed(1)}%`);
        
        console.log(`${betType}: ${(actualWinRate*100).toFixed(2)}% win rate ` +
                   `(expected ${(expectedWinRate*100).toFixed(2)}%)`);
      });
    });

    it("Should validate number bet win rates", () => {
      const trials = 37000;
      const numberToTest = 17; // Test a specific number
      let wins = 0;
      
      for (let i = 0; i < trials; i++) {
        const rouletteResult = calculateRouletteResult(i);
        if (determineWin(rouletteResult, "Number", numberToTest)) {
          wins++;
        }
      }
      
      const actualWinRate = wins / trials;
      const expectedWinRate = 1 / 37;
      const tolerance = 0.005; // 0.5% tolerance
      
      expect(actualWinRate).to.be.closeTo(expectedWinRate, tolerance, 
        `Number ${numberToTest} win rate should be ~${(expectedWinRate*100).toFixed(2)}%`);
      
      console.log(`Number ${numberToTest}: ${(actualWinRate*100).toFixed(2)}% win rate ` +
                 `(expected ${(expectedWinRate*100).toFixed(2)}%)`);
    });
  });

  describe("Edge Cases and Validation", () => {
    it("Should handle boundary number values correctly", () => {
      // Test boundary values
      const boundaryTests = [
        { number: 0, description: "minimum number" },
        { number: 36, description: "maximum number" },
      ];

      boundaryTests.forEach(({ number, description }) => {
        const result = calculateRouletteResult(number);
        expect(result).to.be.at.least(0, `${description} should produce valid result >= 0`);
        expect(result).to.be.at.most(36, `${description} should produce valid result <= 36`);
        
        // Test betting on boundary numbers
        const isWin = determineWin(result, "Number", number);
        expect(isWin).to.equal(true, `Should be able to win by betting on ${description}`);
      });
    });

    it("Should ensure all numbers are either red or black (except 0)", () => {
      for (let number = 1; number <= 36; number++) {
        const isRed = RED_NUMBERS.includes(number);
        const isBlack = BLACK_NUMBERS.includes(number);
        
        expect(isRed || isBlack).to.equal(true, `Number ${number} should be either red or black`);
        expect(isRed && isBlack).to.equal(false, `Number ${number} cannot be both red and black`);
      }
    });

    it("Should ensure proper even/odd distribution", () => {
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

    it("Should validate house edge calculations", () => {
      const betAmount = 1000;
      const testHouseEdges = [200, 300, 400, 500]; // 2%, 3%, 4%, 5%
      
      testHouseEdges.forEach(houseEdge => {
        const colorPayout = calculatePayout(betAmount, "Red", houseEdge);
        const numberPayout = calculatePayout(betAmount, "Number", houseEdge);
        
        // Payouts should decrease as house edge increases
        const expectedColorMultiplier = 2.0 * (1 - houseEdge / 10000);
        const expectedNumberMultiplier = 36.0 * (1 - houseEdge / 10000);
        
        expect(colorPayout).to.be.at.most(betAmount * 2, 
          `Color payout should not exceed 2x with house edge`);
        expect(numberPayout).to.be.at.most(betAmount * 36, 
          `Number payout should not exceed 36x with house edge`);
        
        console.log(`House Edge ${houseEdge}bp: Color ${expectedColorMultiplier.toFixed(2)}x, ` +
                   `Number ${expectedNumberMultiplier.toFixed(2)}x`);
      });
    });
  });
});