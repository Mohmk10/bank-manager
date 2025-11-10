import { CompteEntity, TypeCompte } from '../entities/Compte.entity';
import {
  ICompteRepository,
  CreateCompteDTO,
  UpdateCompteDTO,
  PaginationOptions,
  PaginatedResult,
} from '../repositories/interfaces/ICompteRepository';
import { IClientRepository, CreateClientDTO } from '../repositories/interfaces/IClientRepository';
import { ICompteService } from './interfaces/ICompteService';

export class CompteService implements ICompteService {
  constructor(
    private readonly compteRepository: ICompteRepository,
    private readonly clientRepository: IClientRepository
  ) {}

  async getAllComptes(): Promise<CompteEntity[]> {
    return await this.compteRepository.findAll();
  }

  async getComptesPaginated(options: PaginationOptions): Promise<PaginatedResult<CompteEntity>> {
    return await this.compteRepository.findAllPaginated(options);
  }

  async getRecentComptes(limit: number): Promise<CompteEntity[]> {
    return await this.compteRepository.findRecent(limit);
  }

  async getCompteById(id: string): Promise<CompteEntity> {
    const compte = await this.compteRepository.findById(id);
    if (!compte) {
      throw new Error(`Compte avec l'id ${id} introuvable`);
    }
    if (compte.isDeleted()) {
      throw new Error(`Ce compte a été supprimé`);
    }
    return compte;
  }

  async getCompteByNumero(numeroCompte: string): Promise<CompteEntity> {
    const compte = await this.compteRepository.findByNumeroCompte(numeroCompte);
    if (!compte) {
      throw new Error(`Compte ${numeroCompte} introuvable`);
    }
    if (compte.isDeleted()) {
      throw new Error(`Ce compte a été supprimé`);
    }
    return compte;
  }

  async getComptesByClientId(clientId: string): Promise<CompteEntity[]> {
    return await this.compteRepository.findByClientId(clientId);
  }

  async createCompte(data: CreateCompteDTO): Promise<CompteEntity> {
    const existingCompte = await this.compteRepository.findByNumeroCompte(data.numeroCompte);
    if (existingCompte && !existingCompte.isDeleted()) {
      throw new Error(`Le compte ${data.numeroCompte} existe déjà`);
    }

    const client = await this.clientRepository.findById(data.clientId);
    if (!client) {
      throw new Error(`Client avec l'id ${data.clientId} introuvable`);
    }

    if (data.typeCompte === TypeCompte.EPARGNE && data.joursBloquage) {
      if (data.joursBloquage < 1 || data.joursBloquage > 365) {
        throw new Error('Le nombre de jours de blocage doit être entre 1 et 365');
      }
    }

    if (data.typeCompte === TypeCompte.CHEQUE && data.joursBloquage) {
      throw new Error('Un compte Chèque ne peut pas avoir de jours de blocage');
    }

    const tempCompte = new CompteEntity(
      '',
      data.numeroCompte,
      data.clientId,
      data.typeCompte,
      data.solde || 0,
      data.joursBloquage || null,
      null,
      null,
      new Date(),
      new Date()
    );

    const validation = tempCompte.validate();
    if (!validation.isValid) {
      throw new Error(`Validation échouée: ${validation.errors.join(', ')}`);
    }

    return await this.compteRepository.create(data);
  }

  async createCompteWithClient(
    clientData: CreateClientDTO,
    compteData: Omit<CreateCompteDTO, 'clientId' | 'numeroCompte'>,
    numeroCompte?: string
  ): Promise<{ client: any; compte: CompteEntity }> {
    const existingClient = await this.clientRepository.findByEmail(clientData.email);
    if (existingClient && !existingClient.isDeleted()) {
      throw new Error(`Un client avec l'email ${clientData.email} existe déjà`);
    }

    const generatedNumero = numeroCompte || (await this.generateNumeroCompte());

    const existingCompte = await this.compteRepository.findByNumeroCompte(generatedNumero);
    if (existingCompte && !existingCompte.isDeleted()) {
      throw new Error(`Le compte ${generatedNumero} existe déjà`);
    }

    const client = await this.clientRepository.create(clientData);

    const compte = await this.compteRepository.create({
      numeroCompte: generatedNumero,
      clientId: client.id,
      typeCompte: compteData.typeCompte,
      solde: compteData.solde,
      joursBloquage: compteData.joursBloquage,
    });

    return {
      client: {
        id: client.id,
        prenom: client.prenom,
        nom: client.nom,
        email: client.email,
        telephone: client.telephone,
        adresse: client.adresse,
      },
      compte,
    };
  }

  async updateCompte(id: string, data: UpdateCompteDTO): Promise<CompteEntity> {
    await this.getCompteById(id);
    return await this.compteRepository.update(id, data);
  }

  async softDeleteCompte(id: string): Promise<void> {
    await this.getCompteById(id);
    await this.compteRepository.softDelete(id);
  }

  async restoreCompte(id: string): Promise<void> {
    await this.compteRepository.restore(id);
  }

  async getComptesCount(): Promise<number> {
    return await this.compteRepository.count(false);
  }

  async getTotalSolde(): Promise<number> {
    return await this.compteRepository.getTotalSolde();
  }

  async generateNumeroCompte(): Promise<string> {
    const currentYear = new Date().getFullYear();
    const lastNumero = await this.compteRepository.getLastNumeroCompte();

    if (!lastNumero) {
      return `C${currentYear}000001`;
    }

    const lastYear = parseInt(lastNumero.substring(1, 5));
    const lastSequence = parseInt(lastNumero.substring(5));

    if (lastYear === currentYear) {
      const newSequence = (lastSequence + 1).toString().padStart(6, '0');
      return `C${currentYear}${newSequence}`;
    } else {
      return `C${currentYear}000001`;
    }
  }
}