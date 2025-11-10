import { Router } from 'express';
import { DashboardController } from '../controllers/DashboardController';
import { DashboardService } from '../services/DashboardService';
import { CompteRepository } from '../repositories/CompteRepository';
import { TransactionRepository } from '../repositories/TransactionRepository';
import { prisma } from '../config/database';

const router = Router();

// Dependency Injection
const compteRepository = new CompteRepository(prisma);
const transactionRepository = new TransactionRepository(prisma);
const dashboardService = new DashboardService(compteRepository, transactionRepository);
const dashboardController = new DashboardController(dashboardService);

// Routes
router.get('/stats', dashboardController.getStats);

export default router;