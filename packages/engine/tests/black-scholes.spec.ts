import { normalCDF } from './normal';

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

/**
 * Validates the inputs required by the Black-Scholes model.
 */
function validateInput(input: BlackScholesInput): void {
  const {
    spot,
    strike,
    timeToExpiry,
    riskFreeRate,
    volatility,
  } = input;

  if (!Number.isFinite(spot) || spot <= 0) {
    throw new Error('Spot price must be a positive finite number.');
  }

  if (!Number.isFinite(strike) || strike <= 0) {
    throw new Error('Strike price must be a positive finite number.');
  }

  if (!Number.isFinite(timeToExpiry) || timeToExpiry < 0) {
    throw new Error('Time to expiry must be a non-negative finite number.');
  }

  if (!Number.isFinite(riskFreeRate)) {
    throw new Error('Risk-free rate must be a finite number.');
  }

  if (!Number.isFinite(volatility) || volatility < 0) {
    throw new Error('Volatility must be a non-negative finite number.');
  }
}

/**
 * Calculates d1 in the Black-Scholes formula.
 */
export function calculateD1(input: BlackScholesInput): number {
  validateInput(input);

  const {
    spot,
    strike,
    timeToExpiry,
    riskFreeRate,
    volatility,
  } = input;

  if (timeToExpiry === 0 || volatility === 0) {
    throw new Error(
      'd1 is undefined when time to expiry or volatility is zero.',
    );
  }

  return (
    (Math.log(spot / strike) +
      (riskFreeRate + (volatility * volatility) / 2) * timeToExpiry) /
    (volatility * Math.sqrt(timeToExpiry))
  );
}

/**
 * Calculates d2 using d1.
 */
export function calculateD2(
  input: BlackScholesInput,
  d1: number,
): number {
  validateInput(input);

  if (!Number.isFinite(d1)) {
    throw new Error('d1 must be a finite number.');
  }

  if (input.timeToExpiry === 0 || input.volatility === 0) {
    throw new Error(
      'd2 is undefined when time to expiry or volatility is zero.',
    );
  }

  return d1 - input.volatility * Math.sqrt(input.timeToExpiry);
}

/**
 * Calculates European call and put prices using Black-Scholes.
 */
export function calculateOptionPrices(
  input: BlackScholesInput,
): OptionPrices {
  validateInput(input);

  const {
    spot,
    strike,
    timeToExpiry,
    riskFreeRate,
    volatility,
  } = input;

  // At expiry, options are worth their intrinsic value.
  if (timeToExpiry === 0) {
    return {
      call: Math.max(spot - strike, 0),
      put: Math.max(strike - spot, 0),
    };
  }

  const discountedStrike =
    strike * Math.exp(-riskFreeRate * timeToExpiry);

  // With zero volatility, the future price is deterministic.
  if (volatility === 0) {
    return {
      call: Math.max(spot - discountedStrike, 0),
      put: Math.max(discountedStrike - spot, 0),
    };
  }

  const d1 = calculateD1(input);
  const d2 = calculateD2(input, d1);

  const call =
    spot * normalCDF(d1) -
    discountedStrike * normalCDF(d2);

  const put =
    discountedStrike * normalCDF(-d2) -
    spot * normalCDF(-d1);

  return {
    call: Math.max(0, call),
    put: Math.max(0, put),
  };
}