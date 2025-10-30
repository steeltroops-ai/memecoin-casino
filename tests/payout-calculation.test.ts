import { expect } from "chai";

describe("Payout Calculation Logic", () => {
  // Test the payout calculation logic independently
  
  function calculatePayout(
    betAmount: number,
    gameType: string,
    betData: any,
    houseEdgeBp: number
  ): number {
    let baseMultiplier: number;
    
    switch (gameType) {
      case "CoinFlip":
        baseMultiplier = 2.0; // 2x payout
        break;
      case "DiceRoll":
        // Calculate odds based on probability
        const winningOutcomes = betData.isOver 
          ? (12 - betData.target) 
          : (betData.target - 2);
        baseMultiplier = 11.0 / winningOutcomes; // Total outcomes / winning outcomes
        break;
      case "Roulette":
        switch (betData.betType) {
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
            baseMultiplier = 2.0;
        }
        break;
      default:
        throw new Error("Invalid game type");
    }

    // Apply house edge (reduce payout by house edge percentage)
    const houseEdgeFactor = 1.0 - (houseEdgeBp / 10000.0);
    const finalMultiplier = baseMultiplier * houseEdgeFactor;
    
    const payout = Math.floor(betAmount * finalMultiplier);
    
    // Ensure payout is at least the original bet amount for wins
    return Math.max(payout, betAmount);
  }

  describe("Coin Flip Payouts", () => {
    it("Should calculate correct payout for coin flip with 2% house edge", () => {
      const betAmount = 1000;
      const houseEdge = 200; // 2%
      
      const payout = calculatePayout(betAmount, "CoinFlip", { choice: true }, houseEdge);
      
      // Expected: 1000 * 2.0 * 0.98 = 1960
      expect(payout).to.equal(1960);
    });

    it("Should calculate correct payout for coin flip with 5% house edge", () => {
      const betAmount = 1000;
      const houseEdge = 500; // 5%
      
      const payout = calculatePayout(betAmount, "CoinFlip", { choice: true }, houseEdge);
      
      // Expected: 1000 * 2.0 * 0.95 = 1900
      expect(payout).to.equal(1900);
    });
  });

  describe("Dice Roll Payouts", () => {
    it("Should calculate correct payout for dice roll over 7", () => {
      const betAmount = 1000;
      const houseEdge = 200; // 2%
      
      // Over 7: winning outcomes are 8,9,10,11,12 = 5 outcomes out of 11
      const payout = calculatePayout(
        betAmount, 
        "DiceRoll", 
        { target: 7, isOver: true }, 
        houseEdge
      );
      
      // Expected: 1000 * (11/5) * 0.98 = 1000 * 2.2 * 0.98 = 2156
      expect(payout).to.equal(2156);
    });

    it("Should calculate correct payout for dice roll under 8", () => {
      const betAmount = 1000;
      const houseEdge = 200; // 2%
      
      // Under 8: winning outcomes are 2,3,4,5,6,7 = 6 outcomes out of 11
      const payout = calculatePayout(
        betAmount, 
        "DiceRoll", 
        { target: 8, isOver: false }, 
        houseEdge
      );
      
      // Expected: 1000 * (11/6) * 0.98 = 1000 * 1.833 * 0.98 = 1796
      expect(payout).to.equal(1796);
    });

    it("Should calculate correct payout for dice roll over 11 (low probability)", () => {
      const betAmount = 1000;
      const houseEdge = 200; // 2%
      
      // Over 11: winning outcome is only 12 = 1 outcome out of 11
      const payout = calculatePayout(
        betAmount, 
        "DiceRoll", 
        { target: 11, isOver: true }, 
        houseEdge
      );
      
      // Expected: 1000 * (11/1) * 0.98 = 1000 * 11 * 0.98 = 10780
      expect(payout).to.equal(10780);
    });
  });

  describe("Roulette Payouts", () => {
    it("Should calculate correct payout for roulette color bet", () => {
      const betAmount = 1000;
      const houseEdge = 200; // 2%
      
      const payout = calculatePayout(
        betAmount, 
        "Roulette", 
        { betType: "Red" }, 
        houseEdge
      );
      
      // Expected: 1000 * 2.0 * 0.98 = 1960
      expect(payout).to.equal(1960);
    });

    it("Should calculate correct payout for roulette number bet", () => {
      const betAmount = 100;
      const houseEdge = 200; // 2%
      
      const payout = calculatePayout(
        betAmount, 
        "Roulette", 
        { betType: "Number" }, 
        houseEdge
      );
      
      // Expected: 100 * 36.0 * 0.98 = 3528
      expect(payout).to.equal(3528);
    });
  });

  describe("Edge Cases", () => {
    it("Should ensure minimum payout equals bet amount", () => {
      const betAmount = 1000;
      const houseEdge = 9000; // 90% house edge (extreme case)
      
      const payout = calculatePayout(betAmount, "CoinFlip", { choice: true }, houseEdge);
      
      // Even with extreme house edge, payout should be at least the bet amount
      expect(payout).to.be.at.least(betAmount);
    });

    it("Should handle zero house edge correctly", () => {
      const betAmount = 1000;
      const houseEdge = 0; // 0% house edge
      
      const payout = calculatePayout(betAmount, "CoinFlip", { choice: true }, houseEdge);
      
      // Expected: 1000 * 2.0 * 1.0 = 2000
      expect(payout).to.equal(2000);
    });
  });

  describe("Randomness Distribution", () => {
    it("Should generate different outcomes for coin flip", () => {
      const results: number[] = [];
      
      // Simulate multiple coin flips
      for (let i = 0; i < 100; i++) {
        const randomSeed = Math.floor(Math.random() * 1000000);
        const coinResult = randomSeed % 2;
        results.push(coinResult);
      }
      
      // Should have both heads (0) and tails (1)
      const hasHeads = results.indexOf(0) !== -1;
      const hasTails = results.indexOf(1) !== -1;
      
      expect(hasHeads).to.be.true;
      expect(hasTails).to.be.true;
      
      // Distribution should be roughly balanced (within reasonable range)
      const headsCount = results.filter(r => r === 0).length;
      const tailsCount = results.filter(r => r === 1).length;
      
      expect(headsCount).to.be.within(30, 70); // 30-70% range
      expect(tailsCount).to.be.within(30, 70); // 30-70% range
    });

    it("Should generate valid dice roll outcomes", () => {
      const results: number[] = [];
      
      // Simulate multiple dice rolls
      for (let i = 0; i < 100; i++) {
        const randomSeed = Math.floor(Math.random() * 1000000);
        const diceResult = (randomSeed % 11) + 2; // 2-12
        results.push(diceResult);
      }
      
      // All results should be in valid range
      results.forEach(result => {
        expect(result).to.be.at.least(2);
        expect(result).to.be.at.most(12);
      });
      
      // Should have variety in outcomes
      const uniqueResults = new Set(results);
      expect(uniqueResults.size).to.be.greaterThan(5); // Should have multiple different outcomes
    });

    it("Should generate valid roulette outcomes", () => {
      const results: number[] = [];
      
      // Simulate multiple roulette spins
      for (let i = 0; i < 100; i++) {
        const randomSeed = Math.floor(Math.random() * 1000000);
        const rouletteResult = randomSeed % 37; // 0-36
        results.push(rouletteResult);
      }
      
      // All results should be in valid range
      results.forEach(result => {
        expect(result).to.be.at.least(0);
        expect(result).to.be.at.most(36);
      });
      
      // Should have variety in outcomes
      const uniqueResults = new Set(results);
      expect(uniqueResults.size).to.be.greaterThan(10); // Should have multiple different outcomes
    });
  });
});