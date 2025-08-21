import { Router } from 'express';
import { requireAuth, AuthRequest, getUserAccountOrCreatePaper } from '../middleware/auth.js';
import { prisma } from '../db.js';
import { RandomWalkData } from '../marketData/randomWalk.js';

const router = Router();

router.get('/', requireAuth, async (req: AuthRequest, res) => {
  const account = await getUserAccountOrCreatePaper(req.userId!);
  const trades = await prisma.trade.findMany({ where: { accountId: account.id } });

  // Mark-to-market PnL
  let totalUnrealized = 0;
  const breakdown: Record<string, number> = {};
  for (const t of trades) {
    const last = (await RandomWalkData.getCandles(t.symbol, '15m', 1))[0].close;
    const dir = t.side === 'buy' ? 1 : -1;
    const pnl = (last - t.entryPrice) * t.quantity * dir;
    totalUnrealized += pnl;
    breakdown[t.symbol] = (breakdown[t.symbol] || 0) + 1;
  }
  const totalTrades = trades.length || 1;
  const breakdownPct = Object.entries(breakdown).map(([symbol, count]) => ({ symbol, pct: (count / totalTrades) * 100 }));

  const snaps = await prisma.equitySnapshot.findMany({ where: { accountId: account.id }, orderBy: { createdAt: 'asc' } });
  const equitySeries = snaps.map(s => ({ t: s.createdAt.getTime(), equity: s.equity }));

  const currentEquity = account.balance + totalUnrealized;
  // upsert latest snapshot (coarse)
  await prisma.equitySnapshot.create({ data: { userId: account.userId, accountId: account.id, equity: currentEquity } });

  res.json({
    account: { id: account.id, balance: account.balance, currency: account.currency },
    metrics: { totalUnrealized, equity: currentEquity },
    breakdown: breakdownPct,
    equity: equitySeries,
  });
});

export default router;
