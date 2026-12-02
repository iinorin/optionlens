import {
  calculateD1,
  calculateD2,
  calculateOptionPrices,
  type BlackScholesInput,
} from '../src/black-scholes';

const validInput: BlackScholesInput = {
  spot: 100,
  strike: 100,
  timeToExpiry: 1,
  riskFreeRate: 0.05,
  volatility: 0.2,
};

describe('Black-Scholes calculations', () => {
  describe('calculateD1', () => {
    it('calculates d1 correctly for standard inputs', () => {
      expect(calculateD1(validInput)).toBeCloseTo(0.35, 2);
    });

    it('rejects zero time to expiry', () => {
      expect(() =>
        calculateD1({ ...validInput, timeToExpiry: 0 }),
      ).toThrow('d1 is undefined');
    });

    it('rejects zero volatility', () => {
      expect(() =>
        calculateD1({ ...validInput, volatility: 0 }),
      ).toThrow('d1 is undefined');
    });
  });

  describe('calculateD2', () => {
    it('calculates d2 correctly', () => {
      const d1 = calculateD1(validInput);

      expect(calculateD2(validInput, d1)).toBeCloseTo(0.15, 2);
    });

    it('rejects a non-finite d1 value', () => {
      expect(() => calculateD2(validInput, Infinity)).toThrow(
        'd1 must be a finite number.',
      );
    });
  });

  describe('calculateOptionPrices', () => {
    it('calculates a European call price correctly', () => {
      const prices = calculateOptionPrices(validInput);

      expect(prices.call).toBeCloseTo(10.4506, 3);
    });

    it('calculates a European put price correctly', () => {
      const prices = calculateOptionPrices(validInput);

      expect(prices.put).toBeCloseTo(5.5735, 3);
    });

    it('satisfies put-call parity', () => {
      const prices = calculateOptionPrices(validInput);

      const discountedStrike =
        validInput.strike *
        Math.exp(-validInput.riskFreeRate * validInput.timeToExpiry);

      expect(prices.call - prices.put).toBeCloseTo(
        validInput.spot - discountedStrike,
        5,
      );
    });

    it('returns intrinsic value at expiry', () => {
      const call = calculateOptionPrices({
        ...validInput,
        spot: 110,
        timeToExpiry: 0,
      });

      const put = calculateOptionPrices({
        ...validInput,
        spot: 90,
        timeToExpiry: 0,
      });

      expect(call.call).toBe(10);
      expect(call.put).toBe(0);
      expect(put.call).toBe(0);
      expect(put.put).toBe(10);
    });

    it('handles zero volatility', () => {
      const prices = calculateOptionPrices({
        ...validInput,
        volatility: 0,
      });

      expect(prices.call).toBeGreaterThanOrEqual(0);
      expect(prices.put).toBeGreaterThanOrEqual(0);
    });

    it('rejects invalid spot prices', () => {
      expect(() =>
        calculateOptionPrices({ ...validInput, spot: -100 }),
      ).toThrow('Spot price must be a positive finite number.');
    });

    it('rejects invalid strike prices', () => {
      expect(() =>
        calculateOptionPrices({ ...validInput, strike: 0 }),
      ).toThrow('Strike price must be a positive finite number.');
    });

    it('rejects negative time to expiry', () => {
      expect(() =>
        calculateOptionPrices({ ...validInput, timeToExpiry: -1 }),
      ).toThrow('Time to expiry must be a non-negative finite number.');
    });

    it('rejects negative volatility', () => {
      expect(() =>
        calculateOptionPrices({ ...validInput, volatility: -0.2 }),
      ).toThrow('Volatility must be a non-negative finite number.');
    });

    it('rejects non-finite risk-free rates', () => {
      expect(() =>
        calculateOptionPrices({ ...validInput, riskFreeRate: Infinity }),
      ).toThrow('Risk-free rate must be a finite number.');
    });
  });
});
