import { PrismaClient } from '@prisma/client';
import { CompteEntity } from '../entities/Compte.entity';
import {
  ICompteRepository,
  CreateCompteDTO,
  UpdateCompteDTO,
  FindAllOptions,
  PaginationOptions,
  PaginatedResult,
} from './interfaces/ICompteRepository';

export class CompteRepository implements ICompteRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(options?: FindAllOptions): Promise<CompteEntity[]> {
    const comptes = await this.prisma.compte.findMany({
      where: {
        deletedAt: options?.includeDeleted ? undefined : null,
        typeCompte: options?.typeCompte,
      },
      orderBy: { dateCreation: 'desc' },
    });
    return comptes.map(CompteEntity.fromPrisma);
  }

  async findAllPaginated(options: PaginationOptions): Promise<PaginatedResult<CompteEntity>> {
    const { page, limit, sortBy = 'dateCreation', sortOrder = 'desc', typeCompte, search } = options;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (typeCompte) {
      where.typeCompte = typeCompte;
    }

    if (search) {
      where.OR = [
        { numeroCompte: { contains: search, mode: 'insensitive' } },
        { client: { nom: { contains: search, mode: 'insensitive' } } },
        { client: { prenom: { contains: search, mode: 'insensitive' } } },
      ];
    }

    let orderBy: any = {};
    if (sortBy === 'statut') {
      orderBy = [
        { typeCompte: sortOrder },
        { dateDeblocage: sortOrder === 'asc' ? 'desc' : 'asc' },
      ];
    } else {
      orderBy = { [sortBy]: sortOrder };
    }

    const [comptes, total] = await Promise.all([
      this.prisma.compte.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: { client: true },
      }),
      this.prisma.compte.count({ where }),
    ]);

    return {
      data: comptes.map(CompteEntity.fromPrisma),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findRecent(limit: number): Promise<CompteEntity[]> {
    const comptes = await this.prisma.compte.findMany({
      where: { deletedAt: null },
      take: limit,
      orderBy: { dateCreation: 'desc' },
      include: { client: true },
    });
    return comptes.map(CompteEntity.fromPrisma);
  }

  async findById(id: string): Promise<CompteEntity | null> {
    const compte = await this.prisma.compte.findUnique({
      where: { id },
      include: { client: true },
    });
    return compte ? CompteEntity.fromPrisma(compte) : null;
  }

  async findByNumeroCompte(numeroCompte: string): Promise<CompteEntity | null> {
    const compte = await this.prisma.compte.findUnique({
      where: { numeroCompte },
      include: { client: true },
    });
    return compte ? CompteEntity.fromPrisma(compte) : null;
  }

  async findByClientId(clientId: string): Promise<CompteEntity[]> {
    const comptes = await this.prisma.compte.findMany({
      where: { clientId, deletedAt: null },
      orderBy: { dateCreation: 'desc' },
    });
    return comptes.map(CompteEntity.fromPrisma);
  }

  async create(data: CreateCompteDTO): Promise<CompteEntity> {
    let dateDeblocage: Date | null = null;
    if (data.typeCompte === 'EPARGNE' && data.joursBloquage) {
      dateDeblocage = new Date();
      dateDeblocage.setDate(dateDeblocage.getDate() + data.joursBloquage);
    }

    const compte = await this.prisma.compte.create({
      data: {
        numeroCompte: data.numeroCompte,
        clientId: data.clientId,
        typeCompte: data.typeCompte,
        solde: data.solde ?? 0,
        joursBloquage: data.joursBloquage ?? null,
        dateDeblocage: dateDeblocage,
      },
      include: { client: true },
    });
    return CompteEntity.fromPrisma(compte);
  }

  async update(id: string, data: UpdateCompteDTO): Promise<CompteEntity> {
    const compte = await this.prisma.compte.update({
      where: { id },
      data,
      include: { client: true },
    });
    return CompteEntity.fromPrisma(compte);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.compte.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<void> {
    await this.prisma.compte.update({
      where: { id },
      data: { deletedAt: null },
    });
  }

  async count(includeDeleted: boolean = false): Promise<number> {
    return await this.prisma.compte.count({
      where: {
        deletedAt: includeDeleted ? undefined : null,
      },
    });
  }

  async getTotalSolde(): Promise<number> {
    const result = await this.prisma.compte.aggregate({
      where: { deletedAt: null },
      _sum: {
        solde: true,
      },
    });
    return result._sum.solde || 0;
  }

  async getLastNumeroCompte(): Promise<string | null> {
    const compte = await this.prisma.compte.findFirst({
      orderBy: { numeroCompte: 'desc' },
      select: { numeroCompte: true },
    });
    return compte?.numeroCompte || null;
  }
}