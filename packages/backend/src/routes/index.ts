import { Router } from 'express';
import authRoutes from './auth.routes';
import clientRoutes from './client.routes';
import compteRoutes from './compte.routes';
import transactionRoutes from './transaction.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/clients', clientRoutes);
router.use('/comptes', compteRoutes);
router.use('/transactions', transactionRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;