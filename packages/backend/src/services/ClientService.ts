import { ClientEntity } from '../entities/Client.entity';
import {
  IClientRepository,
  CreateClientDTO,
  UpdateClientDTO,
} from '../repositories/interfaces/IClientRepository';
import { IClientService } from './interfaces/IClientService';

export class ClientService implements IClientService {
  constructor(private readonly clientRepository: IClientRepository) {}

  async getAllClients(): Promise<ClientEntity[]> {
    return await this.clientRepository.findAll();
  }

  async getClientById(id: string): Promise<ClientEntity> {
    const client = await this.clientRepository.findById(id);
    if (!client) {
      throw new Error(`Client avec l'id ${id} introuvable`);
    }
    if (client.isDeleted()) {
      throw new Error(`Ce client a été supprimé`);
    }
    return client;
  }

  async getClientByEmail(email: string): Promise<ClientEntity | null> {
    return await this.clientRepository.findByEmail(email);
  }

  async createClient(data: CreateClientDTO): Promise<ClientEntity> {
    const existingClient = await this.clientRepository.findByEmail(data.email);
    if (existingClient && !existingClient.isDeleted()) {
      throw new Error(`Un client avec l'email ${data.email} existe déjà`);
    }

    const tempClient = new ClientEntity(
      '',
      data.prenom,
      data.nom,
      data.email,
      data.telephone,
      data.adresse || null,
      null,
      new Date(),
      new Date()
    );

    const validation = tempClient.validate();
    if (!validation.isValid) {
      throw new Error(`Validation échouée: ${validation.errors.join(', ')}`);
    }

    return await this.clientRepository.create(data);
  }

  async updateClient(id: string, data: UpdateClientDTO): Promise<ClientEntity> {
    await this.getClientById(id);

    if (data.email) {
      const existingClient = await this.clientRepository.findByEmail(data.email);
      if (existingClient && existingClient.id !== id) {
        throw new Error(`L'email ${data.email} est déjà utilisé`);
      }
    }

    return await this.clientRepository.update(id, data);
  }

  async deleteClient(id: string): Promise<void> {
    await this.getClientById(id);
    await this.clientRepository.softDelete(id);
  }
}