export type PositionSide = 'BUY' | 'SELL';

export type StrategyOptionType = 'CE' | 'PE';

export interface StrategyLeg {
  side: PositionSide;
  optionType: StrategyOptionType;
  strike: number;
  lots: number;
  premium: number;
}

export interface StrategyInput {
  spot: number;
  lotSize: number;
  legs: StrategyLeg[];
}

export interface StrategyPayoffPoint {
  underlyingPrice: number;
  payoff: number;
}

export interface StrategyPLPoint {
  underlyingPrice: number;
  profitLoss: number;
}

export interface StrategyRiskSummary {
  netPremium: number;
  maxProfit: number | 'Unlimited';
  maxLoss: number | 'Unlimited';
  breakevenPoints: number[];
}