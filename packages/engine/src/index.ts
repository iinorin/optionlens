export type OptionType = 'CE' | 'PE';

export type PositionSide = 'BUY' | 'SELL';

export interface OptionContract {
  symbol: string;
  expiry: string;
  strike: number;
  type: OptionType;
  ltp: number;
  bid: number;
  ask: number;
  oi: number;
}

export interface MarketContext {
  spotPrice: number;
  lotSize: number;
  snapshotTime: string;
  riskFreeRate: number;
}

export interface StrategyLeg {
  option: OptionContract;
  side: PositionSide;
  lots: number;
}

export interface Greeks {
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
}

export interface LegAnalysis {
  leg: StrategyLeg;
  impliedVolatility: number | null;
  greeks: Greeks | null;
}

export interface StrategyAnalysis {
  legs: LegAnalysis[];
  netGreeks: Greeks;
}