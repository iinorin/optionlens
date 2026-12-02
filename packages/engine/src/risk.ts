import { calculateStrategyPL } from './pnl';

import type {
  StrategyInput,
  StrategyRiskSummary,
} from './strategy';

/**
 * Removes duplicate breakeven values and sorts them.
 */
function uniqueSorted(values: number[]): number[] {
  return [...new Set(values.map((value) =>
    Number(value.toFixed(8)),
  ))].sort((a, b) => a - b);
}

/**
 * Calculates the slope of the strategy's P&L
 * beyond the highest strike.
 *
 * Only call options contribute to the upper-tail slope.
 */
function calculateUpperTailSlope(input: StrategyInput): number {
  return input.legs.reduce((slope, leg) => {
    if (leg.optionType !== 'CE') {
      return slope;
    }

    const direction = leg.side === 'BUY' ? 1 : -1;

    return slope + direction * leg.lots * input.lotSize;
  }, 0);
}

/**
 * Calculates maximum profit, maximum loss,
 * and exact breakeven points at expiry.
 */
export function calculateStrategyRisk(
  input: StrategyInput,
): StrategyRiskSummary {
  // Collect zero and all unique strike prices.
  const breakpoints = uniqueSorted([
    0,
    ...input.legs.map((leg) => leg.strike),
  ]);

  // Calculate P&L at every breakpoint.
  const points = breakpoints.map((price) => ({
    price,
    pnl: calculateStrategyPL(input, price),
  }));

  const pnlValues = points.map((point) => point.pnl);

  let maxProfit = Math.max(...pnlValues);
  let maxLoss = Math.min(...pnlValues);

  // Determine whether the upper tail is unbounded.
  const upperTailSlope = calculateUpperTailSlope(input);

  let unlimitedProfit = false;
  let unlimitedLoss = false;

  if (upperTailSlope > 0) {
    unlimitedProfit = true;
  } else if (upperTailSlope < 0) {
    unlimitedLoss = true;
  }

  // Find exact breakeven points between adjacent strikes.
  const breakevens: number[] = [];

  for (let index = 0; index < points.length; index++) {
    const current = points[index];

    // A breakpoint itself may be a breakeven.
    if (Math.abs(current.pnl) < 1e-8) {
      breakevens.push(current.price);
    }

    const next = points[index + 1];

    if (!next) {
      continue;
    }

    // If P&L changes sign, solve the linear equation.
    if (current.pnl * next.pnl < 0) {
      const slope =
        (next.pnl - current.pnl) /
        (next.price - current.price);

      const breakeven =
        current.price - current.pnl / slope;

      breakevens.push(breakeven);
    }
  }

  // Check for a breakeven in the unlimited upper interval.
  const lastPoint = points[points.length - 1];

  if (upperTailSlope !== 0) {
    const tailBreakeven =
      lastPoint.price - lastPoint.pnl / upperTailSlope;

    if (tailBreakeven > lastPoint.price) {
      breakevens.push(tailBreakeven);
    }
  }

  return {
    netPremium: input.legs.reduce((total, leg) => {
      const amount =
        leg.premium * leg.lots * input.lotSize;

      return leg.side === 'BUY'
        ? total + amount
        : total - amount;
    }, 0),

    maxProfit: unlimitedProfit
      ? 'Unlimited'
      : maxProfit,

    maxLoss: unlimitedLoss
      ? 'Unlimited'
      : maxLoss,

    breakevenPoints: uniqueSorted(breakevens),
  };
}