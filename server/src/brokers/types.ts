export type OrderSide = 'buy' | 'sell';
export type AssetClass = 'forex' | 'stock' | 'crypto';

export interface PlaceOrderRequest {
  symbol: string;
  assetClass: AssetClass;
  side: OrderSide;
  quantity: number; // units or shares
  entryPrice?: number; // optional for market
  stopLoss?: number;
  takeProfit?: number;
}

export interface Position {
  symbol: string;
  quantity: number;
  avgPrice: number;
  unrealizedPnl: number;
}

export interface AccountInfo {
  equity: number;
  buyingPower: number;
  currency: string;
}

export interface BrokerAdapter {
  getAccountInfo(accountId: string): Promise<AccountInfo>;
  placeOrder(accountId: string, order: PlaceOrderRequest): Promise<{ id: string; status: 'filled' | 'rejected' | 'submitted'; fillPrice?: number }>;
}
