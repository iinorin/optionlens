import {
  calculateExpiryPayoff,
  generatePayoffCurve,
} from '../src/payoff';

import type { StrategyInput } from '../src/strategy';

describe('Expiry payoff calculations', () => {
  const lotSize = 50;

  it('calculates a long call payoff correctly', () => {
    const strategy: StrategyInput = {
      spot: 100,
      lotSize,
      legs: [
        { side: 'BUY', optionType: 'CE', strike: 100, lots: 1, premium: 10},
      ],
    };

    expect(calculateExpiryPayoff(strategy, 120)).toBe(1000);
    expect(calculateExpiryPayoff(strategy, 90)).toBe(0);
  });

  it('calculates a long put payoff correctly', () => {
    const strategy: StrategyInput = {
      spot: 100,
      lotSize,
      legs: [
        { side: 'BUY', optionType: 'PE', strike: 100, lots: 1, premium: 10},
      ],
    };

    expect(calculateExpiryPayoff(strategy, 80)).toBe(1000);
    expect(calculateExpiryPayoff(strategy, 120)).toBe(0);
  });

  it('calculates a short call payoff correctly', () => {
    const strategy: StrategyInput = {
      spot: 100,
      lotSize,
      legs: [
        { side: 'SELL', optionType: 'CE', strike: 100, lots: 1, premium: 10},
      ],
    };

    expect(calculateExpiryPayoff(strategy, 120)).toBe(-1000);
    expect(calculateExpiryPayoff(strategy, 90)).toBe(0);
  });

  it('calculates a bull call spread payoff correctly', () => {
    const strategy: StrategyInput = {
      spot: 100,
      lotSize,
      legs: [
        { side: 'BUY', optionType: 'CE', strike: 100, lots: 1, premium: 10},
        { side: 'SELL', optionType: 'CE', strike: 120, lots: 1, premium: 10 },
      ],
    };

    expect(calculateExpiryPayoff(strategy, 90)).toBe(0);
    expect(calculateExpiryPayoff(strategy, 110)).toBe(500);
    expect(calculateExpiryPayoff(strategy, 130)).toBe(1000);
  });

  it('multiplies payoff by the number of lots', () => {
    const strategy: StrategyInput = {
      spot: 100,
      lotSize,
      legs: [
        { side: 'BUY', optionType: 'CE', strike: 100, lots: 2, premium: 10},
      ],
    };

    expect(calculateExpiryPayoff(strategy, 120)).toBe(2000);
  });

  it('generates a payoff curve with the requested number of intervals', () => {
    const strategy: StrategyInput = {
      spot: 100,
      lotSize,
      legs: [
        { side: 'BUY', optionType: 'CE', strike: 100, lots: 1, premium: 10 },
      ],
    };

    const curve = generatePayoffCurve(strategy, 80, 120, 4);

    expect(curve).toHaveLength(5);
    expect(curve[0].underlyingPrice).toBe(80);
    expect(curve[4].underlyingPrice).toBe(120);
  });

  it('rejects invalid lot sizes', () => {
    const strategy: StrategyInput = {
      spot: 100,
      lotSize: 0,
      legs: [
        { side: 'BUY', optionType: 'CE', strike: 100, lots: 1, premium: 10},
      ],
    };

    expect(() => calculateExpiryPayoff(strategy, 120)).toThrow(
      'Lot size must be positive and finite.',
    );
  });
});