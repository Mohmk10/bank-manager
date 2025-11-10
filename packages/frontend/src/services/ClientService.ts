import { ApiClient } from './api';

export interface Client {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  adresse: string | null;
}

export interface UpdateClientData {
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  adresse?: string;
}

export class ClientService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  async getAllClients(): Promise<Client[]> {
    const response = await this.api.get<Client[]>('/clients');
    return response.data || [];
  }

  async getClientById(id: string): Promise<Client | null> {
    const response = await this.api.get<Client>(`/clients/${id}`);
    return response.data || null;
  }

  async updateClient(id: string, data: UpdateClientData): Promise<Client | null> {
    const response = await this.api.put<Client>(`/clients/${id}`, data);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erreur lors de la modification');
    }
    return response.data || null;
  }
}