// Centralized roulette constants for all test files
export const RED_NUMBERS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36] as const;
export const BLACK_NUMBERS = [2,4,6,8,10,11,13,15,17,20,22,24,26,28,29,31,33,35] as const;

// Type-safe bet types
export type RouletteBetType = "Red" | "Black" | "Even" | "Odd" | "Number";

// Performance-optimized lookups using Sets
const RED_NUMBERS_SET = new Set(RED_NUMBERS);
const BLACK_NUMBERS_SET = new Set(BLACK_NUMBERS);

// Utility functions for roulette logic
export function isRedNumber(number: number): boolean {
  return RED_NUMBERS_SET.has(number);
}

export function isBlackNumber(number: number): boolean {
  return BLACK_NUMBERS_SET.has(number);
}

export function isValidRouletteNumber(number: number): boolean {
  return number >= 0 && number <= 36 && Number.isInteger(number);
}

export function getNumberColor(number: number): "red" | "black" | "green" | null {
  if (number === 0) return "green";
  if (isRedNumber(number)) return "red";
  if (isBlackNumber(number)) return "black";
  return null;
}