import { ApiClient } from './api';

export interface Client {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  adresse: string | null;
}

export interface Compte {
  id: string;
  numeroCompte: string;
  clientId: string;
  client?: Client;
  typeCompte: 'EPARGNE' | 'CHEQUE';
  solde: number;
  joursBloquage: number | null;
  dateDeblocage: string | null;
  deletedAt: string | null;
  dateCreation: string;
  dateModification: string;
  statut: 'ACTIF' | 'BLOQUE';
  statutLabel: string;
  joursRestants: number;
  isBloque: boolean;
}

export interface CreateCompteData {
  numeroCompte: string;
  clientId: string;
  typeCompte: 'EPARGNE' | 'CHEQUE';
  solde?: number;
  joursBloquage?: number;
}

export interface CreateClientData {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  adresse?: string;
}

export interface UpdateCompteData {
  solde?: number;
}

export interface PaginatedComptes {
  data: Compte[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class CompteService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  async getAllComptes(): Promise<Compte[]> {
    const response = await this.api.get<Compte[]>('/comptes');
    return response.data || [];
  }

  async getComptesPaginated(
    page: number = 1,
    limit: number = 5,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
    typeCompte?: string,
    search?: string
  ): Promise<PaginatedComptes> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (sortBy) params.append('sortBy', sortBy);
    if (sortOrder) params.append('sortOrder', sortOrder);
    if (typeCompte) params.append('typeCompte', typeCompte);
    if (search) params.append('search', search);

    const response = await this.api.get<PaginatedComptes>(`/comptes/paginated?${params.toString()}`);
    return response.data || { data: [], total: 0, page: 1, limit: 5, totalPages: 0 };
  }

  async getRecentComptes(limit: number = 5): Promise<Compte[]> {
    const response = await this.api.get<Compte[]>(`/comptes/recent?limit=${limit}`);
    return response.data || [];
  }

  async getCompteById(id: string): Promise<Compte | null> {
    const response = await this.api.get<Compte>(`/comptes/${id}`);
    return response.data || null;
  }

  async createCompte(data: CreateCompteData): Promise<Compte | null> {
    const response = await this.api.post<Compte>('/comptes', data);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erreur lors de la création');
    }
    return response.data || null;
  }

  async createCompteWithClient(
    clientData: CreateClientData,
    compteData: { typeCompte: 'EPARGNE' | 'CHEQUE'; solde?: number; joursBloquage?: number },
    numeroCompte: string
  ): Promise<any> {
    const response = await this.api.post<any>('/comptes/create-with-client', {
      client: clientData,
      compte: compteData,
      numeroCompte,
    });
    if (!response.success) {
      throw new Error(response.error?.message || 'Erreur lors de la création');
    }
    return response.data || null;
  }

  async generateNumeroCompte(): Promise<string> {
    const response = await this.api.post<{ numeroCompte: string }>('/comptes/generate-numero', {});
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erreur lors de la génération');
    }
    return response.data.numeroCompte;
  }

  async updateCompte(id: string, data: UpdateCompteData): Promise<Compte | null> {
    const response = await this.api.put<Compte>(`/comptes/${id}`, data);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erreur lors de la modification');
    }
    return response.data || null;
  }

  async deleteCompte(id: string): Promise<void> {
    const response = await this.api.delete(`/comptes/${id}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erreur lors de la suppression');
    }
  }
}