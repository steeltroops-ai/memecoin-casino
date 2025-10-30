import { RED_NUMBERS, BLACK_NUMBERS, RouletteBetType } from "./roulette-constants";

// Strategy pattern for different bet validations
export interface BetValidator {
  validate(result: number, betValue?: number): boolean;
  getMultiplier(): number;
  getProbability(): number;
}

export class RedBetValidator implements BetValidator {
  validate(result: number): boolean {
    return RED_NUMBERS.includes(result);
  }
  
  getMultiplier(): number {
    return 2.0;
  }
  
  getProbability(): number {
    return 18 / 37;
  }
}

export class BlackBetValidator implements BetValidator {
  validate(result: number): boolean {
    return BLACK_NUMBERS.includes(result);
  }
  
  getMultiplier(): number {
    return 2.0;
  }
  
  getProbability(): number {
    return 18 / 37;
  }
}

export class EvenBetValidator implements BetValidator {
  validate(result: number): boolean {
    return result !== 0 && result % 2 === 0;
  }
  
  getMultiplier(): number {
    return 2.0;
  }
  
  getProbability(): number {
    return 18 / 37;
  }
}

export class OddBetValidator implements BetValidator {
  validate(result: number): boolean {
    return result % 2 === 1;
  }
  
  getMultiplier(): number {
    return 2.0;
  }
  
  getProbability(): number {
    return 18 / 37;
  }
}

export class NumberBetValidator implements BetValidator {
  validate(result: number, betValue?: number): boolean {
    return result === betValue;
  }
  
  getMultiplier(): number {
    return 36.0;
  }
  
  getProbability(): number {
    return 1 / 37;
  }
}

// Factory for creating validators
export class BetValidatorFactory {
  static create(betType: RouletteBetType): BetValidator {
    switch (betType) {
      case "Red":
        return new RedBetValidator();
      case "Black":
        return new BlackBetValidator();
      case "Even":
        return new EvenBetValidator();
      case "Odd":
        return new OddBetValidator();
      case "Number":
        return new NumberBetValidator();
      default:
        throw new Error(`Unknown bet type: ${betType}`);
    }
  }
}

// Utility class for payout calculations
export class PayoutCalculator {
  static calculate(
    betAmount: number, 
    multiplier: number, 
    houseEdgeBp: number
  ): number {
    const houseEdgeFactor = 1.0 - (houseEdgeBp / 10000.0);
    const finalMultiplier = multiplier * houseEdgeFactor;
    const payout = Math.floor(betAmount * finalMultiplier);
    
    // Ensure minimum payout equals bet amount
    return Math.max(payout, betAmount);
  }
  
  static calculateExpectedValue(
    probability: number, 
    multiplier: number, 
    houseEdgeBp: number
  ): number {
    const houseEdgeFactor = 1.0 - (houseEdgeBp / 10000.0);
    const adjustedMultiplier = multiplier * houseEdgeFactor;
    return (probability * adjustedMultiplier) - 1.0;
  }
}