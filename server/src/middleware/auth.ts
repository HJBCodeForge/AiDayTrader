import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { prisma } from '../db.js';
import type { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  userId?: string;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });
  const token = auth.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, config.jwtSecret) as { uid: string };
    req.userId = payload.uid;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export async function getUserAccountOrCreatePaper(userId: string) {
  let account = await prisma.account.findFirst({ where: { userId, broker: 'PAPER' } });
  if (!account) {
    account = await prisma.account.create({ data: { userId, broker: 'PAPER', name: 'Paper Account', currency: 'USD' } });
  }
  return account;
}
