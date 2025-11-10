import { TransactionEntity } from '../../entities/Transaction.entity';
import { CreateTransactionDTO } from '../../repositories/interfaces/ITransactionRepository';

export interface ITransactionService {
  getAllTransactions(): Promise<TransactionEntity[]>;
  getRecentTransactions(limit: number): Promise<TransactionEntity[]>;
  getTransactionById(id: string): Promise<TransactionEntity>;
  getTransactionsByCompte(compteId: string): Promise<TransactionEntity[]>;
  createTransaction(data: CreateTransactionDTO): Promise<TransactionEntity>;
  getTodayTransactionsCount(): Promise<number>;
  generateIdTransaction(): Promise<string>;
}