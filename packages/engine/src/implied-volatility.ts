import {
  calculateOptionPrices,
  type BlackScholesInput,
} from './black-scholes';

export type OptionType = 'call' | 'put';

export interface ImpliedVolatilityInput
  extends Omit<BlackScholesInput, 'volatility'> {
  marketPrice: number;
  optionType: OptionType;
  tolerance?: number;
  maxIterations?: number;
  maxVolatility?: number;
}

/**
 * Calculates implied volatility using the bisection method.
 *
 * Returns:
 * - A volatility value as a decimal, e.g. 0.2 = 20%
 * - null when IV cannot be calculated reliably
 */
export function calculateImpliedVolatility(
  input: ImpliedVolatilityInput,
): number | null {
  const {
    spot,
    strike,
    timeToExpiry,
    riskFreeRate,
    marketPrice,
    optionType,
    tolerance = 0.000001,
    maxIterations = 100,
    maxVolatility = 5,
  } = input;

  if (!Number.isFinite(marketPrice) || marketPrice < 0) {
    throw new Error(
      'Market price must be a non-negative finite number.',
    );
  }

  if (spot <= 0 || strike <= 0) {
    throw new Error(
      'Spot and strike prices must be positive.',
    );
  }

  if (!Number.isFinite(riskFreeRate)) {
    throw new Error(
      'Risk-free rate must be a finite number.',
    );
  }

  if (timeToExpiry <= 0) {
    return null;
  }

  if (optionType !== 'call' && optionType !== 'put') {
    throw new Error('Option type must be call or put.');
  }

  const discountedStrike =
    strike * Math.exp(-riskFreeRate * timeToExpiry);

  const intrinsicValue =
    optionType === 'call'
      ? Math.max(spot - discountedStrike, 0)
      : Math.max(discountedStrike - spot, 0);

  const upperBound =
    optionType === 'call'
      ? spot
      : discountedStrike;

  if (marketPrice < intrinsicValue - tolerance) {
    return null;
  }

  if (marketPrice > upperBound + tolerance) {
    return null;
  }

  if (marketPrice <= intrinsicValue + tolerance) {
    return 0;
  }

  let low = 0;
  let high = maxVolatility;

  for (let iteration = 0; iteration < maxIterations; iteration++) {
    const midpoint = (low + high) / 2;

    const prices = calculateOptionPrices({
      spot,
      strike,
      timeToExpiry,
      riskFreeRate,
      volatility: midpoint,
    });

    const theoreticalPrice =
      optionType === 'call'
        ? prices.call
        : prices.put;

    const difference = theoreticalPrice - marketPrice;

    if (Math.abs(difference) <= tolerance) {
      return midpoint;
    }

    if (difference > 0) {
      high = midpoint;
    } else {
      low = midpoint;
    }
  }

  return null;
}