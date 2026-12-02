import { calculateGreeks } from '../src/greeks';

describe('Option Greeks', () => {
  const input = {
    spot: 100,
    strike: 100,
    timeToExpiry: 1,
    riskFreeRate: 0.065,
    volatility: 0.2,
  };

  describe('Delta', () => {
    it('returns a positive delta for a call', () => {
      const greeks = calculateGreeks(input, 'call');

      expect(greeks.delta).toBeGreaterThan(0);
      expect(greeks.delta).toBeLessThan(1);
    });

    it('returns a negative delta for a put', () => {
      const greeks = calculateGreeks(input, 'put');

      expect(greeks.delta).toBeGreaterThan(-1);
      expect(greeks.delta).toBeLessThan(0);
    });
  });

  describe('Gamma', () => {
    it('returns positive gamma for a call and put', () => {
      const call = calculateGreeks(input, 'call');
      const put = calculateGreeks(input, 'put');

      expect(call.gamma).toBeGreaterThan(0);
      expect(put.gamma).toBeGreaterThan(0);
      expect(call.gamma).toBeCloseTo(put.gamma, 10);
    });
  });

  describe('Theta', () => {
    it('returns negative theta for a call and put under these inputs', () => {
      const call = calculateGreeks(input, 'call');
      const put = calculateGreeks(input, 'put');

      expect(call.theta).toBeLessThan(0);
      expect(put.theta).toBeLessThan(0);
    });
  });

  describe('Vega', () => {
    it('returns positive vega for a call and put', () => {
      const call = calculateGreeks(input, 'call');
      const put = calculateGreeks(input, 'put');

      expect(call.vega).toBeGreaterThan(0);
      expect(put.vega).toBeGreaterThan(0);
      expect(call.vega).toBeCloseTo(put.vega, 10);
    });
  });

  describe('Input validation', () => {
    it('rejects zero volatility', () => {
      expect(() =>
        calculateGreeks(
          { ...input, volatility: 0 },
          'call',
        ),
      ).toThrow('Volatility must be positive.');
    });

    it('rejects zero time to expiry', () => {
      expect(() =>
        calculateGreeks(
          { ...input, timeToExpiry: 0 },
          'call',
        ),
      ).toThrow('Time to expiry must be positive.');
    });
  });
});