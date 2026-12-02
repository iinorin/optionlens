import { calculateStrategyRisk } from '../src/risk';

import type { StrategyInput } from '../src/strategy';

describe('Strategy risk analysis', () => {
  describe('Bull call spread', () => {
    it('calculates maximum profit, maximum loss and breakeven', () => {
      const strategy: StrategyInput = {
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

      const result = calculateStrategyRisk(strategy);

      expect(result.netPremium).toBe(350);
      expect(result.maxProfit).toBe(650);
      expect(result.maxLoss).toBe(-350);
      expect(result.breakevenPoints).toEqual([107]);
    });
  });

  describe('Short straddle', () => {
    it('detects unlimited loss and calculates both breakevens', () => {
      const strategy: StrategyInput = {
        spot: 100,
        lotSize: 50,
        legs: [
          {
            side: 'SELL',
            optionType: 'CE',
            strike: 100,
            lots: 1,
            premium: 10,
          },
          {
            side: 'SELL',
            optionType: 'PE',
            strike: 100,
            lots: 1,
            premium: 10,
          },
        ],
      };

      const result = calculateStrategyRisk(strategy);

      expect(result.netPremium).toBe(-1000);
      expect(result.maxProfit).toBe(1000);
      expect(result.maxLoss).toBe('Unlimited');
      expect(result.breakevenPoints).toEqual([80, 120]);
    });
  });

  describe('Iron condor', () => {
    it('calculates maximum profit, maximum loss and both breakevens', () => {
      const strategy: StrategyInput = {
        spot: 100,
        lotSize: 50,
        legs: [
          {
            side: 'BUY',
            optionType: 'PE',
            strike: 80,
            lots: 1,
            premium: 2,
          },
          {
            side: 'SELL',
            optionType: 'PE',
            strike: 90,
            lots: 1,
            premium: 5,
          },
          {
            side: 'SELL',
            optionType: 'CE',
            strike: 110,
            lots: 1,
            premium: 5,
          },
          {
            side: 'BUY',
            optionType: 'CE',
            strike: 120,
            lots: 1,
            premium: 2,
          },
        ],
      };

      const result = calculateStrategyRisk(strategy);

      expect(result.netPremium).toBe(-300);
      expect(result.maxProfit).toBe(300);
      expect(result.maxLoss).toBe(-200);
      expect(result.breakevenPoints).toEqual([84, 116]);
    });
  });
});