import { ApiClient } from './api';

export interface Transaction {
  id: string;
  idTransaction: string;
  compteId: string;
  numeroCompte: string;
  type: 'DEPOT' | 'RETRAIT';
  montant: number;
  description?: string;
  date: string;
  statut: 'COMPLETE' | 'EN_ATTENTE' | 'ECHOUE';
}

export interface CreateTransactionData {
  idTransaction: string;
  compteId: string;
  numeroCompte: string;
  type: 'DEPOT' | 'RETRAIT';
  montant: number;
  description?: string;
  statut?: 'COMPLETE' | 'EN_ATTENTE' | 'ECHOUE';
}

export class TransactionService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  async getAllTransactions(): Promise<Transaction[]> {
    const response = await this.api.get<Transaction[]>('/transactions');
    return response.data || [];
  }

  async getRecentTransactions(limit: number = 5): Promise<Transaction[]> {
    const response = await this.api.get<Transaction[]>(`/transactions/recent?limit=${limit}`);
    return response.data || [];
  }

  async getTransactionsByCompte(compteId: string): Promise<Transaction[]> {
    const response = await this.api.get<Transaction[]>(`/transactions/compte/${compteId}`);
    return response.data || [];
  }

  async createTransaction(data: CreateTransactionData): Promise<Transaction | null> {
    const response = await this.api.post<Transaction>('/transactions', data);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erreur lors de la création');
    }
    return response.data || null;
  }

  async generateIdTransaction(): Promise<string> {
    const response = await this.api.post<{ idTransaction: string }>('/transactions/generate-id', {});
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erreur lors de la génération');
    }
    return response.data.idTransaction;
  }
}