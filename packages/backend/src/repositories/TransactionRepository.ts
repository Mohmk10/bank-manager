import { PrismaClient } from '@prisma/client';
import { TransactionEntity } from '../entities/Transaction.entity';
import {
  ITransactionRepository,
  CreateTransactionDTO,
} from './interfaces/ITransactionRepository';

export class TransactionRepository implements ITransactionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(): Promise<TransactionEntity[]> {
    const transactions = await this.prisma.transaction.findMany({
      orderBy: { date: 'desc' },
    });
    return transactions.map(TransactionEntity.fromPrisma);
  }

  async findRecent(limit: number): Promise<TransactionEntity[]> {
    const transactions = await this.prisma.transaction.findMany({
      take: limit,
      orderBy: { date: 'desc' },
    });
    return transactions.map(TransactionEntity.fromPrisma);
  }

  async findById(id: string): Promise<TransactionEntity | null> {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
    });
    return transaction ? TransactionEntity.fromPrisma(transaction) : null;
  }

  async findByCompteId(compteId: string): Promise<TransactionEntity[]> {
    const transactions = await this.prisma.transaction.findMany({
      where: { compteId },
      orderBy: { date: 'desc' },
    });
    return transactions.map(TransactionEntity.fromPrisma);
  }

  async create(data: CreateTransactionDTO): Promise<TransactionEntity> {
    const transaction = await this.prisma.transaction.create({
      data,
    });
    return TransactionEntity.fromPrisma(transaction);
  }

  async countToday(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return await this.prisma.transaction.count({
      where: {
        date: {
          gte: today,
        },
      },
    });
  }

  async getLastIdTransaction(): Promise<string | null> {
    const transaction = await this.prisma.transaction.findFirst({
      orderBy: { idTransaction: 'desc' },
      select: { idTransaction: true },
    });
    return transaction?.idTransaction || null;
  }
}