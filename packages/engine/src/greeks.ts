import {
  calculateD1,
  calculateD2,
  type BlackScholesInput,
} from './black-scholes';

import { normalCDF, normalPDF } from './normal';

import type { OptionType } from './implied-volatility';

export interface OptionGreeks {
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
}

/**
 * Calculates the Greeks for a European call or put option.
 *
 * Theta is expressed per calendar day.
 * Vega is expressed per 1 volatility percentage point.
 */
export function calculateGreeks(
  input: BlackScholesInput,
  optionType: OptionType,
): OptionGreeks {
  const {
    spot,
    strike,
    timeToExpiry,
    riskFreeRate,
    volatility,
  } = input;

  if (
    !Number.isFinite(spot) ||
    spot <= 0 ||
    !Number.isFinite(strike) ||
    strike <= 0
  ) {
    throw new Error('Spot and strike must be positive finite numbers.');
  }

  if (
    !Number.isFinite(timeToExpiry) ||
    timeToExpiry <= 0
  ) {
    throw new Error('Time to expiry must be positive.');
  }

  if (
    !Number.isFinite(volatility) ||
    volatility <= 0
  ) {
    throw new Error('Volatility must be positive.');
  }

  if (!Number.isFinite(riskFreeRate)) {
    throw new Error('Risk-free rate must be finite.');
  }

  if (optionType !== 'call' && optionType !== 'put') {
    throw new Error('Option type must be call or put.');
  }

  const d1 = calculateD1(input);
  const d2 = calculateD2(input, d1);

  const sqrtTime = Math.sqrt(timeToExpiry);
  const discountFactor = Math.exp(-riskFreeRate * timeToExpiry);
  const density = normalPDF(d1);

  const delta =
    optionType === 'call'
      ? normalCDF(d1)
      : normalCDF(d1) - 1;

  const gamma =
    density / (spot * volatility * sqrtTime);

  const thetaAnnual =
    optionType === 'call'
      ? -(spot * density * volatility) / (2 * sqrtTime) -
        riskFreeRate *
          strike *
          discountFactor *
          normalCDF(d2)
      : -(spot * density * volatility) / (2 * sqrtTime) +
        riskFreeRate *
          strike *
          discountFactor *
          normalCDF(-d2);

  const theta = thetaAnnual / 365;

  const vega =
    (spot * density * sqrtTime) / 100;

  return {
    delta,
    gamma,
    theta,
    vega,
  };
}