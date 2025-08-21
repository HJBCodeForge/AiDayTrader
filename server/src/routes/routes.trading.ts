import { Router } from 'express';
import { requireAuth, AuthRequest, getUserAccountOrCreatePaper } from '../middleware/auth.js';
import { RandomWalkData } from '../marketData/randomWalk.js';
import { detectPhase, strategyForPhase } from '../strategies/engine.js';
import { config } from '../config.js';
import { PaperBroker } from '../brokers/paper.js';
import { IBKRAdapter, RobinhoodAdapter, WebullAdapter, PepperstoneAdapter } from '../brokers/stubs.js';
import { AssetClass } from '../brokers/types.js';

const router = Router();

const broker = () => {
  switch (config.broker) {
    case 'PAPER':
      return PaperBroker;
    case 'IBKR':
      return IBKRAdapter;
    case 'ROBINHOOD':
      return RobinhoodAdapter;
    case 'WEBULL':
      return WebullAdapter;
    case 'PEPPERSTONE':
      return PepperstoneAdapter;
  }
};

router.post('/analyze', requireAuth, async (req: AuthRequest, res): Promise<any> => {
  const { symbol, assetClass } = (req as any).body as { symbol: string; assetClass: AssetClass };
  if (!symbol || !assetClass) return res.status(400).json({ error: 'symbol and assetClass required' });
  const c4h = await RandomWalkData.getCandles(symbol, '4h', 200);
  const c1h = await RandomWalkData.getCandles(symbol, '1h', 300);
  const c15 = await RandomWalkData.getCandles(symbol, '15m', 300);
  const phase = detectPhase(c1h, c4h);
  const signal = strategyForPhase(phase, c15);
  if (!signal) return res.json({ suitable: false, reason: 'No valid setup now', phase });
  res.json({ suitable: true, phase, signal });
});

router.post('/execute', requireAuth, async (req: AuthRequest, res): Promise<any> => {
  const { symbol, assetClass } = (req as any).body as { symbol: string; assetClass: AssetClass };
  if (!symbol || !assetClass) return res.status(400).json({ error: 'symbol and assetClass required' });
  const c4h = await RandomWalkData.getCandles(symbol, '4h', 200);
  const c1h = await RandomWalkData.getCandles(symbol, '1h', 300);
  const c15 = await RandomWalkData.getCandles(symbol, '15m', 300);
  const phase = detectPhase(c1h, c4h);
  const signal = strategyForPhase(phase, c15);
  if (!signal) return res.status(200).json({ suitable: false, reason: 'No valid setup now', phase });

  // Risk: 10% of available funds, derive quantity by entry price
  const account = await getUserAccountOrCreatePaper(req.userId!);
  const accInfo = await broker().getAccountInfo(account.id);
  const allocation = accInfo.equity * 0.1;
  const qty = Math.max(1, Math.floor(allocation / signal.entry));

  const side = signal.side;
  const order = await broker().placeOrder(account.id, {
    symbol,
    assetClass,
    side,
    quantity: qty,
    entryPrice: signal.entry,
    stopLoss: signal.stop,
    takeProfit: signal.takeProfit,
  });
  res.json({ placed: true, order, phase, signal, qty, allocation });
});

export default router;
