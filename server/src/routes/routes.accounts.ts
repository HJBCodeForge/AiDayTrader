import { Router } from 'express';
import { requireAuth, AuthRequest, getUserAccountOrCreatePaper } from '../middleware/auth.js';
import { prisma } from '../db.js';

const router = Router();

router.get('/me', requireAuth, async (req: AuthRequest, res): Promise<any> => {
  const userId = req.userId!;
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { accounts: true } });
  res.json({ user: { id: user?.id, email: user?.email, username: user?.username }, accounts: user?.accounts ?? [] });
});

router.post('/paper', requireAuth, async (req: AuthRequest, res): Promise<any> => {
  const account = await getUserAccountOrCreatePaper(req.userId!);
  res.json({ account });
});

export default router;
