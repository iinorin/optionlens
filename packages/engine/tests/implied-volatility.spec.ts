import { calculateOptionPrices } from '../src/black-scholes';
import { calculateImpliedVolatility } from '../src/implied-volatility';

describe('Implied volatility calculations', () => {
  const knownVolatility = 0.3;

  const input = {
    spot: 100,
    strike: 100,
    timeToExpiry: 1,
    riskFreeRate: 0.065,
  };

  it('recovers known call volatility from its market price', () => {
    const prices = calculateOptionPrices({
      ...input,
      volatility: knownVolatility,
    });

    const impliedVolatility = calculateImpliedVolatility({
      ...input,
      marketPrice: prices.call,
      optionType: 'call',
    });

    expect(impliedVolatility).not.toBeNull();
    expect(impliedVolatility!).toBeCloseTo(knownVolatility, 4);
  });

  it('recovers known put volatility from its market price', () => {
    const prices = calculateOptionPrices({
      ...input,
      volatility: knownVolatility,
    });

    const impliedVolatility = calculateImpliedVolatility({
      ...input,
      marketPrice: prices.put,
      optionType: 'put',
    });

    expect(impliedVolatility).not.toBeNull();
    expect(impliedVolatility!).toBeCloseTo(knownVolatility, 4);
  });

  it('returns null when market price is below intrinsic value', () => {
    const impliedVolatility = calculateImpliedVolatility({
      spot: 120,
      strike: 100,
      timeToExpiry: 1,
      riskFreeRate: 0.065,
      marketPrice: 1,
      optionType: 'call',
    });

    expect(impliedVolatility).toBeNull();
  });

  it('returns null when the option has expired', () => {
    const impliedVolatility = calculateImpliedVolatility({
      ...input,
      timeToExpiry: 0,
      marketPrice: 10,
      optionType: 'call',
    });

    expect(impliedVolatility).toBeNull();
  });
});