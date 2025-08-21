export type Timeframe = '15m' | '1h' | '4h';

export interface Candle {
  time: number; // epoch ms
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface MarketDataSource {
  getCandles(symbol: string, tf: Timeframe, limit: number): Promise<Candle[]>;
}
