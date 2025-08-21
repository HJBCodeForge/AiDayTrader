import { Candle } from '../marketData/types.js';

export type MarketPhase = 'accumulation' | 'markup' | 'distribution' | 'markdown';

export interface StrategySignal {
  side: 'buy' | 'sell';
  entry: number;
  stop: number;
  takeProfit: number;
  strategy: string;
  marketPhase: MarketPhase;
}

export interface PhaseDetector {
  detectPhase(candles1h: Candle[], candles4h: Candle[]): MarketPhase;
}
