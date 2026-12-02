export type PositionSide = 'BUY' | 'SELL';

export type StrategyOptionType = 'CE' | 'PE';

export interface StrategyLeg {
  side: PositionSide;
  optionType: StrategyOptionType;
  strike: number;
  lots: number;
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