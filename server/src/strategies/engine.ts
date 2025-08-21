import { Candle } from '../marketData/types.js';
import { MarketPhase, StrategySignal } from './types.js';

const sma = (arr: number[], n: number) => {
  if (arr.length < n) return 0;
  const slice = arr.slice(-n);
  return slice.reduce((a, b) => a + b, 0) / n;
};

const slope = (arr: number[], n: number) => {
  if (arr.length < n) return 0;
  const s = sma(arr, n);
  return arr[arr.length - 1] - s;
};

const isRange = (arr: number[], n: number, tol = 0.01) => {
  if (arr.length < n) return false;
  const sub = arr.slice(-n);
  const max = Math.max(...sub);
  const min = Math.min(...sub);
  const mid = (max + min) / 2;
  return (max - min) / mid < 0.03 + tol; // 3% band
};

export function detectPhase(candles1h: Candle[], candles4h: Candle[]): MarketPhase {
  const c1 = candles1h.map(c => c.close);
  const c4 = candles4h.map(c => c.close);
  const trendUp = slope(c4, 20) > 0 && slope(c1, 20) > 0;
  const trendDown = slope(c4, 20) < 0 && slope(c1, 20) < 0;
  const ranging = isRange(c1, 48);
  if (ranging) {
    // Use recent direction to decide accumulation vs distribution
    return trendUp ? 'accumulation' : trendDown ? 'distribution' : 'accumulation';
  }
  return trendUp ? 'markup' : 'markdown';
}

export function strategyForPhase(phase: MarketPhase, candles15: Candle[]): StrategySignal | null {
  switch (phase) {
    case 'accumulation':
      return rangeBreakoutLong(candles15, 'accumulation');
    case 'markup':
      return bullFlag(candles15);
    case 'distribution':
      return rangeBreakdownShort(candles15, 'distribution');
    case 'markdown':
      return bearFlag(candles15);
  }
}

function rangeBreakoutLong(candles: Candle[], phase: 'accumulation' | 'distribution'): StrategySignal | null {
  const closes = candles.map(c => c.close);
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);
  const rangeLen = 48; // last 12h on 15m
  if (closes.length < rangeLen + 1) return null;
  const hi = Math.max(...highs.slice(-rangeLen));
  const lo = Math.min(...lows.slice(-rangeLen));
  const last = closes[closes.length - 1];
  const prev = closes[closes.length - 2];
  const breakout = last > hi && prev <= hi * 1.001; // close above
  if (!breakout) return null;
  const height = hi - lo;
  const entry = last;
  const stop = lo * 0.999;
  const takeProfit = entry + height;
  return { side: 'buy', entry, stop, takeProfit, strategy: 'RangeBreakoutLong', marketPhase: phase };
}

function rangeBreakdownShort(candles: Candle[], phase: 'distribution' | 'accumulation'): StrategySignal | null {
  const closes = candles.map(c => c.close);
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);
  const rangeLen = 48;
  if (closes.length < rangeLen + 1) return null;
  const hi = Math.max(...highs.slice(-rangeLen));
  const lo = Math.min(...lows.slice(-rangeLen));
  const last = closes[closes.length - 1];
  const prev = closes[closes.length - 2];
  const breakdown = last < lo && prev >= lo * 0.999;
  if (!breakdown) return null;
  const height = hi - lo;
  const entry = last;
  const stop = hi * 1.001;
  const takeProfit = entry - height;
  return { side: 'sell', entry, stop, takeProfit, strategy: 'RangeBreakdownShort', marketPhase: phase };
}

function bullFlag(candles: Candle[]): StrategySignal | null {
  // Heuristic: require last N candles to pull back mildly while short-term MA above long-term MA
  const closes = candles.map(c => c.close);
  if (closes.length < 60) return null;
  const ma20 = sma(closes, 20);
  const ma50 = sma(closes, 50);
  if (!(closes[closes.length - 1] > ma20 && ma20 > ma50)) return null;
  // breakout: last close above max of last 10 highs
  const highs = candles.map(c => c.high);
  const recentHigh = Math.max(...highs.slice(-10));
  const last = closes[closes.length - 1];
  if (last <= recentHigh) return null;
  const pullbackLow = Math.min(...candles.slice(-20).map(c => c.low));
  const entry = last;
  const stop = pullbackLow;
  const risk = entry - stop;
  if (risk <= 0) return null;
  const takeProfit = entry + 2 * risk;
  return { side: 'buy', entry, stop, takeProfit, strategy: 'BullFlag', marketPhase: 'markup' };
}

function bearFlag(candles: Candle[]): StrategySignal | null {
  const closes = candles.map(c => c.close);
  if (closes.length < 60) return null;
  const ma20 = sma(closes, 20);
  const ma50 = sma(closes, 50);
  if (!(closes[closes.length - 1] < ma20 && ma20 < ma50)) return null;
  const lows = candles.map(c => c.low);
  const recentLow = Math.min(...lows.slice(-10));
  const last = closes[closes.length - 1];
  if (last >= recentLow) return null;
  const pullbackHigh = Math.max(...candles.slice(-20).map(c => c.high));
  const entry = last;
  const stop = pullbackHigh;
  const risk = stop - entry;
  if (risk <= 0) return null;
  const takeProfit = entry - 2 * risk;
  return { side: 'sell', entry, stop, takeProfit, strategy: 'BearFlag', marketPhase: 'markdown' };
}
