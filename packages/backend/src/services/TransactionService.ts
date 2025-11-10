import { TransactionEntity, TypeTransaction } from '../entities/Transaction.entity';
import {
  ITransactionRepository,
  CreateTransactionDTO,
} from '../repositories/interfaces/ITransactionRepository';
import { ITransactionService } from './interfaces/ITransactionService';
import { ICompteRepository } from '../repositories/interfaces/ICompteRepository';
import { TypeCompte } from '../entities/Compte.entity';

export class TransactionService implements ITransactionService {
  private readonly FRAIS_CHEQUE = 0.008;

  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly compteRepository: ICompteRepository
  ) {}

  async getAllTransactions(): Promise<TransactionEntity[]> {
    return await this.transactionRepository.findAll();
  }

  async getRecentTransactions(limit: number): Promise<TransactionEntity[]> {
    return await this.transactionRepository.findRecent(limit);
  }

  async getTransactionById(id: string): Promise<TransactionEntity> {
    const transaction = await this.transactionRepository.findById(id);
    if (!transaction) {
      throw new Error(`Transaction avec l'id ${id} introuvable`);
    }
    return transaction;
  }

  async getTransactionsByCompte(compteId: string): Promise<TransactionEntity[]> {
    return await this.transactionRepository.findByCompteId(compteId);
  }

  async createTransaction(data: CreateTransactionDTO): Promise<TransactionEntity> {
    const compte = await this.compteRepository.findById(data.compteId);
    if (!compte) {
      throw new Error(`Compte avec l'id ${data.compteId} introuvable`);
    }

    if (compte.isDeleted()) {
      throw new Error(`Ce compte a été supprimé`);
    }

    if (data.type === TypeTransaction.RETRAIT && compte.isBloque()) {
      throw new Error(
        `Impossible d'effectuer un retrait. Le compte est bloqué pour encore ${compte.getJoursRestants()} jour(s)`
      );
    }

    const tempTransaction = new TransactionEntity(
      '',
      data.idTransaction,
      data.compteId,
      data.numeroCompte,
      data.type,
      data.montant,
      new Date(),
      data.statut || ('COMPLETE' as any)
    );

    const validation = tempTransaction.validate();
    if (!validation.isValid) {
      throw new Error(`Validation échouée: ${validation.errors.join(', ')}`);
    }

    let montantFinal = data.montant;
    let frais = 0;

    if (compte.typeCompte === TypeCompte.CHEQUE) {
      frais = data.montant * this.FRAIS_CHEQUE;
      if (data.type === TypeTransaction.DEPOT) {
        montantFinal = data.montant - frais;
      } else {
        montantFinal = data.montant + frais;
      }
    }

    if (data.type === TypeTransaction.RETRAIT && compte.solde < montantFinal) {
      throw new Error(
        `Solde insuffisant. Montant requis: ${montantFinal.toFixed(0)} FCFA (incluant frais de ${frais.toFixed(0)} FCFA)`
      );
    }

    const transaction = await this.transactionRepository.create(data);

    const nouveauSolde =
      data.type === TypeTransaction.DEPOT
        ? compte.solde + montantFinal
        : compte.solde - montantFinal;

    await this.compteRepository.update(data.compteId, { solde: nouveauSolde } as any);

    return transaction;
  }

  async getTodayTransactionsCount(): Promise<number> {
    return await this.transactionRepository.countToday();
  }

  async generateIdTransaction(): Promise<string> {
    const currentYear = new Date().getFullYear();
    const lastId = await this.transactionRepository.getLastIdTransaction();

    if (!lastId) {
      return `T${currentYear}000001`;
    }

    const lastYear = parseInt(lastId.substring(1, 5));
    const lastSequence = parseInt(lastId.substring(5));

    if (lastYear === currentYear) {
      const newSequence = (lastSequence + 1).toString().padStart(6, '0');
      return `T${currentYear}${newSequence}`;
    } else {
      return `T${currentYear}000001`;
    }
  }
}