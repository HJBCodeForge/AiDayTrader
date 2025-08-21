import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_change',
  nodeEnv: process.env.NODE_ENV || 'development',
  broker: (process.env.BROKER || 'PAPER') as 'PAPER' | 'IBKR' | 'ROBINHOOD' | 'WEBULL' | 'PEPPERSTONE',
};
