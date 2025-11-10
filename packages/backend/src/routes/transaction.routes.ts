import { Router } from 'express';
import { TransactionController } from '../controllers/TransactionController';
import { TransactionService } from '../services/TransactionService';
import { TransactionRepository } from '../repositories/TransactionRepository';
import { CompteRepository } from '../repositories/CompteRepository';
import { prisma } from '../config/database';

const router = Router();

const transactionRepository = new TransactionRepository(prisma);
const compteRepository = new CompteRepository(prisma);
const transactionService = new TransactionService(transactionRepository, compteRepository);
const transactionController = new TransactionController(transactionService);

router.get('/', transactionController.getAllTransactions);
router.get('/recent', transactionController.getRecentTransactions);
router.post('/generate-id', transactionController.generateIdTransaction);
router.get('/:id', transactionController.getTransactionById);
router.get('/compte/:compteId', transactionController.getTransactionsByCompte);
router.post('/', transactionController.createTransaction);

export default router;