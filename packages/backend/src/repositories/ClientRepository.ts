import { PrismaClient } from '@prisma/client';
import { ClientEntity } from '../entities/Client.entity';
import {
  IClientRepository,
  CreateClientDTO,
  UpdateClientDTO,
} from './interfaces/IClientRepository';

export class ClientRepository implements IClientRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(): Promise<ClientEntity[]> {
    const clients = await this.prisma.client.findMany({
      where: { deletedAt: null },
      orderBy: { dateCreation: 'desc' },
    });
    return clients.map(ClientEntity.fromPrisma);
  }

  async findById(id: string): Promise<ClientEntity | null> {
    const client = await this.prisma.client.findUnique({
      where: { id },
    });
    return client ? ClientEntity.fromPrisma(client) : null;
  }

  async findByEmail(email: string): Promise<ClientEntity | null> {
    const client = await this.prisma.client.findUnique({
      where: { email },
    });
    return client ? ClientEntity.fromPrisma(client) : null;
  }

  async create(data: CreateClientDTO): Promise<ClientEntity> {
    const client = await this.prisma.client.create({
      data,
    });
    return ClientEntity.fromPrisma(client);
  }

  async update(id: string, data: UpdateClientDTO): Promise<ClientEntity> {
    const client = await this.prisma.client.update({
      where: { id },
      data,
    });
    return ClientEntity.fromPrisma(client);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.client.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}