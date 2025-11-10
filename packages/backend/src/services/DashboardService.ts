import { ICompteRepository } from '../repositories/interfaces/ICompteRepository';
import { ITransactionRepository } from '../repositories/interfaces/ITransactionRepository';
import { IDashboardService, DashboardStats } from './interfaces/IDashboardService';

export class DashboardService implements IDashboardService {
  constructor(
    private readonly compteRepository: ICompteRepository,
    private readonly transactionRepository: ITransactionRepository
  ) {}

  async getStats(): Promise<DashboardStats> {
    const [totalComptes, soldeTotal, transactionsAujourdhui] = await Promise.all([
      this.compteRepository.count(),
      this.compteRepository.getTotalSolde(),
      this.transactionRepository.countToday(),
    ]);

    return {
      totalComptes,
      soldeTotal,
      transactionsAujourdhui,
    };
  }
}