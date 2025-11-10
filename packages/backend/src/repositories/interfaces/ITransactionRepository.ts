import { TransactionEntity, TypeTransaction, StatutTransaction } from '../../entities/Transaction.entity';

export interface ITransactionRepository {
  findAll(): Promise<TransactionEntity[]>;
  findRecent(limit: number): Promise<TransactionEntity[]>;
  findById(id: string): Promise<TransactionEntity | null>;
  findByCompteId(compteId: string): Promise<TransactionEntity[]>;
  create(data: CreateTransactionDTO): Promise<TransactionEntity>;
  countToday(): Promise<number>;
  getLastIdTransaction(): Promise<string | null>;
}

export interface CreateTransactionDTO {
  idTransaction: string;
  compteId: string;
  numeroCompte: string;
  type: TypeTransaction;
  montant: number;
  description?: string;
  statut?: StatutTransaction;
}