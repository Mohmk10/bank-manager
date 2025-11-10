import { ClientEntity } from '../../entities/Client.entity';

export interface IClientRepository {
  findAll(): Promise<ClientEntity[]>;
  findById(id: string): Promise<ClientEntity | null>;
  findByEmail(email: string): Promise<ClientEntity | null>;
  create(data: CreateClientDTO): Promise<ClientEntity>;
  update(id: string, data: UpdateClientDTO): Promise<ClientEntity>;
  softDelete(id: string): Promise<void>;
}

export interface CreateClientDTO {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  adresse?: string;
}

export interface UpdateClientDTO {
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  adresse?: string;
}