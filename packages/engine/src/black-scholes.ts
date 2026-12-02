import { normalCDF, normalPDF } from './normal';

export interface BlackScholesInput {
  spot: number;
  strike: number;
  timeToExpiry: number;
  riskFreeRate: number;
  volatility: number;
}

export interface OptionPrices {
  call: number;
  put: number;
}

export function calculateD1(input: BlackScholesInput): number {
  const { spot, strike, timeToExpiry, riskFreeRate, volatility } = input;

  return (
    (Math.log(spot / strike) +
      (riskFreeRate + (volatility * volatility) / 2) * timeToExpiry) /
    (volatility * Math.sqrt(timeToExpiry))
  );
}

export function calculateD2(
  input: BlackScholesInput,
  d1: number,
): number {
  return d1 - input.volatility * Math.sqrt(input.timeToExpiry);
}

export function calculateOptionPrices(
  input: BlackScholesInput,
): OptionPrices {
  const { spot, strike, timeToExpiry, riskFreeRate } = input;

  const d1 = calculateD1(input);
  const d2 = calculateD2(input, d1);

  const discountFactor = Math.exp(-riskFreeRate * timeToExpiry);

  const call =
    spot * normalCDF(d1) -
    strike * discountFactor * normalCDF(d2);

  const put =
    strike * discountFactor * normalCDF(-d2) -
    spot * normalCDF(-d1);

  return {
    call: Math.max(0, call),
    put: Math.max(0, put),
  };
}