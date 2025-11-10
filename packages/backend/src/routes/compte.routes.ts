import { Router } from 'express';
import { CompteController } from '../controllers/CompteController';
import { CompteService } from '../services/CompteService';
import { CompteRepository } from '../repositories/CompteRepository';
import { ClientRepository } from '../repositories/ClientRepository';
import { prisma } from '../config/database';

const router = Router();

const compteRepository = new CompteRepository(prisma);
const clientRepository = new ClientRepository(prisma);
const compteService = new CompteService(compteRepository, clientRepository);
const compteController = new CompteController(compteService);

router.get('/paginated', compteController.getComptesPaginated);
router.get('/recent', compteController.getRecentComptes);
router.post('/generate-numero', compteController.generateNumeroCompte);
router.post('/create-with-client', compteController.createCompteWithClient);
router.get('/client/:clientId', compteController.getComptesByClientId);
router.post('/:id/restore', compteController.restoreCompte);

router.get('/', compteController.getAllComptes);
router.get('/:id', compteController.getCompteById);
router.post('/', compteController.createCompte);
router.put('/:id', compteController.updateCompte);
router.delete('/:id', compteController.softDeleteCompte);

export default router;