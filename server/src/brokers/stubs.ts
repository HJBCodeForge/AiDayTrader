import { BrokerAdapter } from './types.js';

const unsupported = (name: string): never => {
  throw new Error(`${name} adapter not implemented. Use PAPER for now.`);
};

export const IBKRAdapter: BrokerAdapter = {
  getAccountInfo: async () => unsupported('IBKR'),
  placeOrder: async () => unsupported('IBKR'),
};

export const RobinhoodAdapter: BrokerAdapter = {
  getAccountInfo: async () => unsupported('Robinhood'),
  placeOrder: async () => unsupported('Robinhood'),
};

export const WebullAdapter: BrokerAdapter = {
  getAccountInfo: async () => unsupported('Webull'),
  placeOrder: async () => unsupported('Webull'),
};

export const PepperstoneAdapter: BrokerAdapter = {
  getAccountInfo: async () => unsupported('Pepperstone'),
  placeOrder: async () => unsupported('Pepperstone'),
};
