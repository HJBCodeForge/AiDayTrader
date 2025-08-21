import { Router } from 'express';
import auth from './routes.auth';
import accounts from './routes.accounts';
import trading from './routes.trading';
import dashboard from './routes.dashboard';

export const router = Router();
router.use('/auth', auth);
router.use('/accounts', accounts);
router.use('/trading', trading);
router.use('/dashboard', dashboard);
