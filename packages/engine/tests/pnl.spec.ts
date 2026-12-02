import {
  calculateNetPremium,
  calculateStrategyPL,
  generatePLCurve,
} from '../src/pnl';

import type { StrategyInput } from '../src/strategy';

describe('Strategy P&L calculations', () => {
  const longCall: StrategyInput = {
    spot: 100,
    lotSize: 50,
    legs: [
      {
        side: 'BUY',
        optionType: 'CE',
        strike: 100,
        lots: 1,
        premium: 10,
      },
    ],
  };

  describe('calculateNetPremium', () => {
    it('calculates the premium paid for a long call', () => {
      expect(calculateNetPremium(longCall)).toBe(500);
    });

    it('calculates net credit for a short option', () => {
      const strategy: StrategyInput = {
        ...longCall,
        legs: [
          {
            side: 'SELL',
            optionType: 'CE',
            strike: 100,
            lots: 1,
            premium: 10,
          },
        ],
      };

      expect(calculateNetPremium(strategy)).toBe(-500);
    });
  });

  describe('calculateStrategyPL', () => {
    it('calculates profit when the long call finishes in the money', () => {
      expect(calculateStrategyPL(longCall, 120)).toBe(500);
    });

    it('calculates the maximum loss when the long call expires out of the money', () => {
      expect(calculateStrategyPL(longCall, 90)).toBe(-500);
    });

    it('calculates P&L correctly for a bull call spread', () => {
      const bullCallSpread: StrategyInput = {
        spot: 100,
        lotSize: 50,
        legs: [
          {
            side: 'BUY',
            optionType: 'CE',
            strike: 100,
            lots: 1,
            premium: 12,
          },
          {
            side: 'SELL',
            optionType: 'CE',
            strike: 120,
            lots: 1,
            premium: 5,
          },
        ],
      };

      expect(calculateStrategyPL(bullCallSpread, 90)).toBe(-350);
      expect(calculateStrategyPL(bullCallSpread, 110)).toBe(150);
      expect(calculateStrategyPL(bullCallSpread, 130)).toBe(650);
    });
  });

  describe('generatePLCurve', () => {
    it('generates the expected number of P&L points', () => {
      const curve = generatePLCurve(longCall, 90, 110, 10);

      expect(curve).toHaveLength(11);
    });

    it('generates correct P&L values across the price range', () => {
      const curve = generatePLCurve(longCall, 90, 110, 2);

      expect(curve[0].profitLoss).toBe(-500);
      expect(curve[1].profitLoss).toBe(-500);
      expect(curve[2].profitLoss).toBe(0);
    });
  });
});