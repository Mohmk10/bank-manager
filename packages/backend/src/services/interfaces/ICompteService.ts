import { CompteEntity } from '../../entities/Compte.entity';
import {
  CreateCompteDTO,
  UpdateCompteDTO,
  PaginationOptions,
  PaginatedResult,
} from '../../repositories/interfaces/ICompteRepository';
import { CreateClientDTO } from '../../repositories/interfaces/IClientRepository';

export interface ICompteService {
  getAllComptes(): Promise<CompteEntity[]>;
  getComptesPaginated(options: PaginationOptions): Promise<PaginatedResult<CompteEntity>>;
  getRecentComptes(limit: number): Promise<CompteEntity[]>;
  getCompteById(id: string): Promise<CompteEntity>;
  getCompteByNumero(numeroCompte: string): Promise<CompteEntity>;
  getComptesByClientId(clientId: string): Promise<CompteEntity[]>;
  createCompte(data: CreateCompteDTO): Promise<CompteEntity>;
  createCompteWithClient(clientData: CreateClientDTO, compteData: Omit<CreateCompteDTO, 'clientId' | 'numeroCompte'>, numeroCompte?: string): Promise<{ client: any; compte: CompteEntity }>;
  updateCompte(id: string, data: UpdateCompteDTO): Promise<CompteEntity>;
  softDeleteCompte(id: string): Promise<void>;
  restoreCompte(id: string): Promise<void>;
  getComptesCount(): Promise<number>;
  getTotalSolde(): Promise<number>;
  generateNumeroCompte(): Promise<string>;
}