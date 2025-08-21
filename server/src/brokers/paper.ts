import { BrokerAdapter, AccountInfo, PlaceOrderRequest } from './types.js';
import { prisma } from '../db.js';

// Very simple paper adapter using Account.balance and logging trades
export const PaperBroker: BrokerAdapter = {
  async getAccountInfo(accountId: string): Promise<AccountInfo> {
    const account = await prisma.account.findUnique({ where: { id: accountId } });
    if (!account) throw new Error('Account not found');
    return { equity: account.balance, buyingPower: account.balance, currency: account.currency };
  },

  async placeOrder(accountId: string, order: PlaceOrderRequest) {
    const account = await prisma.account.findUnique({ where: { id: accountId } });
    if (!account) throw new Error('Account not found');

    // 10% capital per trade
    const maxAllocation = account.balance * 0.1;
    const price = order.entryPrice ?? 100; // mock market price if none provided
    const notional = price * Math.abs(order.quantity);
    if (notional > maxAllocation) {
      throw new Error('Order exceeds 10% allocation cap');
    }

    // Immediately "fill"
    const trade = await prisma.trade.create({
      data: {
        userId: account.userId,
        accountId,
        symbol: order.symbol,
        assetClass: order.assetClass,
        side: order.side,
        quantity: order.quantity,
        entryPrice: price,
        stopLoss: order.stopLoss ?? 0,
        takeProfit: order.takeProfit ?? 0,
        strategy: 'AUTO',
        marketPhase: 'AUTO',
        status: 'open',
      },
    });

    // Deduct simplistic commission-free placeholder and reserve notional (paper)
    await prisma.account.update({
      where: { id: accountId },
      data: { balance: account.balance - notional * 0.0 },
    });

    return { id: trade.id, status: 'filled', fillPrice: price };
  },
};
