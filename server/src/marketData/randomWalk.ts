import { Candle, MarketDataSource, Timeframe } from './types.js';

const tfMs: Record<Timeframe, number> = { '15m': 15 * 60 * 1000, '1h': 60 * 60 * 1000, '4h': 4 * 60 * 60 * 1000 };

export const RandomWalkData: MarketDataSource = {
  async getCandles(symbol: string, tf: Timeframe, limit: number): Promise<Candle[]> {
    const now = Date.now();
    let price = 100;
    const out: Candle[] = [];
    for (let i = limit - 1; i >= 0; i--) {
      const t = now - i * tfMs[tf];
      const drift = (Math.random() - 0.5) * 0.5;
      const vol = Math.random() * 2;
      const open = price;
      price = Math.max(1, price + drift);
      const close = price;
      const high = Math.max(open, close) + vol;
      const low = Math.min(open, close) - vol;
      out.push({ time: t, open, high, low, close, volume: Math.random() * 1000 + 1000 });
    }
    return out;
  },
};
