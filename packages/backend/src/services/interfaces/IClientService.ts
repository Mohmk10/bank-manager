import { ClientEntity } from '../../entities/Client.entity';
import { CreateClientDTO, UpdateClientDTO } from '../../repositories/interfaces/IClientRepository';

export interface IClientService {
  getAllClients(): Promise<ClientEntity[]>;
  getClientById(id: string): Promise<ClientEntity>;
  getClientByEmail(email: string): Promise<ClientEntity | null>;
  createClient(data: CreateClientDTO): Promise<ClientEntity>;
  updateClient(id: string, data: UpdateClientDTO): Promise<ClientEntity>;
  deleteClient(id: string): Promise<void>;
}