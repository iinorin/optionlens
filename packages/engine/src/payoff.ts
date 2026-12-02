import type {
  StrategyInput,
  StrategyPayoffPoint,
} from './strategy';

/**
 * Calculates the expiry payoff for a single option leg.
 */
function calculateLegPayoff(
  underlyingPrice: number,
  strike: number,
  optionType: 'CE' | 'PE',
  side: 'BUY' | 'SELL',
): number {
  const intrinsicValue =
    optionType === 'CE'
      ? Math.max(underlyingPrice - strike, 0)
      : Math.max(strike - underlyingPrice, 0);

  return side === 'BUY'
    ? intrinsicValue
    : -intrinsicValue;
}

/**
 * Calculates total expiry payoff for a strategy.
 *
 * Payoff is measured in currency units and includes
 * lot size and number of lots.
 */
export function calculateExpiryPayoff(
  input: StrategyInput,
  underlyingPrice: number,
): number {
  const { lotSize, legs } = input;

  if (!Number.isFinite(underlyingPrice) || underlyingPrice < 0) {
    throw new Error('Underlying price must be non-negative and finite.');
  }

  if (!Number.isFinite(lotSize) || lotSize <= 0) {
    throw new Error('Lot size must be positive and finite.');
  }

  if (!legs || legs.length < 1 || legs.length > 4) {
    throw new Error('A strategy must contain between 1 and 4 legs.');
  }

  return legs.reduce((total, leg) => {
    if (!Number.isFinite(leg.strike) || leg.strike <= 0) {
      throw new Error('Strike must be positive and finite.');
    }

    if (!Number.isInteger(leg.lots) || leg.lots <= 0) {
      throw new Error('Lots must be a positive integer.');
    }

    const payoffPerUnit = calculateLegPayoff(
      underlyingPrice,
      leg.strike,
      leg.optionType,
      leg.side,
    );

    return total + payoffPerUnit * leg.lots * lotSize;
  }, 0);
}

/**
 * Generates expiry payoff points across a range of underlying prices.
 */
export function generatePayoffCurve(
  input: StrategyInput,
  minPrice: number,
  maxPrice: number,
  steps = 100,
): StrategyPayoffPoint[] {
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
      payoff: calculateExpiryPayoff(input, underlyingPrice),
    };
  });
}