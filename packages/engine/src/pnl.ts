import {
  calculateExpiryPayoff,
} from './payoff';

import type {
  StrategyInput,
  StrategyPLPoint,
} from './strategy';

/**
 * Calculates the net premium paid for a strategy.
 *
 * Positive value = net debit (money paid).
 * Negative value = net credit (money received).
 */
export function calculateNetPremium(
  input: StrategyInput,
): number {
  const { lotSize, legs } = input;

  if (!Number.isFinite(lotSize) || lotSize <= 0) {
    throw new Error('Lot size must be positive and finite.');
  }

  if (!legs || legs.length < 1 || legs.length > 4) {
    throw new Error('A strategy must contain between 1 and 4 legs.');
  }

  return legs.reduce((total, leg) => {
    if (!Number.isFinite(leg.premium) || leg.premium < 0) {
      throw new Error('Premium must be non-negative and finite.');
    }

    if (!Number.isInteger(leg.lots) || leg.lots <= 0) {
      throw new Error('Lots must be a positive integer.');
    }

    const premiumAmount =
      leg.premium * leg.lots * lotSize;

    return leg.side === 'BUY'
      ? total + premiumAmount
      : total - premiumAmount;
  }, 0);
}

/**
 * Calculates actual strategy profit or loss at expiry.
 */
export function calculateStrategyPL(
  input: StrategyInput,
  underlyingPrice: number,
): number {
  const expiryPayoff = calculateExpiryPayoff(
    input,
    underlyingPrice,
  );

  const netPremium = calculateNetPremium(input);

  return expiryPayoff - netPremium;
}

/**
 * Generates a profit/loss curve across an underlying price range.
 */
export function generatePLCurve(
  input: StrategyInput,
  minPrice: number,
  maxPrice: number,
  steps = 100,
): StrategyPLPoint[] {
  if (
    !Number.isFinite(minPrice) ||
    !Number.isFinite(maxPrice) ||
    minPrice < 0 ||
    maxPrice <= minPrice
  ) {
    throw new Error('Invalid underlying price range.');
  }

  if (!Number.isInteger(steps) || steps < 1) {
    throw new Error('Steps must be a positive integer.');
  }

  const interval = (maxPrice - minPrice) / steps;

  return Array.from({ length: steps + 1 }, (_, index) => {
    const underlyingPrice = minPrice + interval * index;

    return {
      underlyingPrice,
      profitLoss: calculateStrategyPL(
        input,
        underlyingPrice,
      ),
    };
  });
}