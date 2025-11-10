import { CompteEntity, TypeCompte } from '../../entities/Compte.entity';

export interface ICompteRepository {
  findAll(options?: FindAllOptions): Promise<CompteEntity[]>;
  findAllPaginated(options: PaginationOptions): Promise<PaginatedResult<CompteEntity>>;
  findRecent(limit: number): Promise<CompteEntity[]>;
  findById(id: string): Promise<CompteEntity | null>;
  findByNumeroCompte(numeroCompte: string): Promise<CompteEntity | null>;
  findByClientId(clientId: string): Promise<CompteEntity[]>;
  create(data: CreateCompteDTO): Promise<CompteEntity>;
  update(id: string, data: UpdateCompteDTO): Promise<CompteEntity>;
  softDelete(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  count(includeDeleted?: boolean): Promise<number>;
  getTotalSolde(): Promise<number>;
  getLastNumeroCompte(): Promise<string | null>;
}

export interface CreateCompteDTO {
  numeroCompte: string;
  clientId: string;
  typeCompte: TypeCompte;
  solde?: number;
  joursBloquage?: number;
}

export interface UpdateCompteDTO {
  solde?: number;
}

export interface FindAllOptions {
  includeDeleted?: boolean;
  typeCompte?: TypeCompte;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: 'dateCreation' | 'solde' | 'statut';
  sortOrder?: 'asc' | 'desc';
  typeCompte?: TypeCompte;
  search?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}