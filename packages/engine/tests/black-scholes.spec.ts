import {
  calculateD1,
  calculateD2,
  calculateOptionPrices,
} from '../src/black-scholes';

describe('Black-Scholes Pricing', () => {
  const input = {
    spot: 100,
    strike: 100,
    timeToExpiry: 1,
    riskFreeRate: 0.05,
    volatility: 0.2,
  };

  it('should calculate d1 correctly', () => {
    expect(calculateD1(input)).toBeCloseTo(0.35, 5);
  });

  it('should calculate d2 correctly', () => {
    const d1 = calculateD1(input);

    expect(calculateD2(input, d1)).toBeCloseTo(0.15, 5);
  });

  it('should calculate call and put prices', () => {
    const prices = calculateOptionPrices(input);

    expect(prices.call).toBeCloseTo(10.4506, 2);
    expect(prices.put).toBeCloseTo(5.5735, 2);
  });

  it('should satisfy put-call parity', () => {
    const prices = calculateOptionPrices(input);

    const lhs = prices.call - prices.put;
    const rhs =
      input.spot -
      input.strike * Math.exp(-input.riskFreeRate * input.timeToExpiry);

    expect(lhs).toBeCloseTo(rhs, 5);
  });
});