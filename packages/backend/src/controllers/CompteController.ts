import { Request, Response } from 'express';
import { ICompteService } from '../services/interfaces/ICompteService';
import { asyncHandler } from '../middlewares/asyncHandler.middleware';

export class CompteController {
  constructor(private readonly compteService: ICompteService) {}

  public getAllComptes = asyncHandler(async (req: Request, res: Response) => {
    const comptes = await this.compteService.getAllComptes();

    const comptesWithStatut = comptes.map((compte) => ({
      id: compte.id,
      numeroCompte: compte.numeroCompte,
      clientId: compte.clientId,
      typeCompte: compte.typeCompte,
      solde: compte.solde,
      joursBloquage: compte.joursBloquage,
      dateDeblocage: compte.dateDeblocage,
      deletedAt: compte.deletedAt,
      dateCreation: compte.dateCreation,
      dateModification: compte.dateModification,
      statut: compte.getStatut(),
      statutLabel: compte.getStatutLabel(),
      joursRestants: compte.getJoursRestants(),
      isBloque: compte.isBloque(),
    }));

    res.status(200).json({
      success: true,
      data: comptesWithStatut,
    });
  });

  public getComptesPaginated = asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 5;
    const sortBy = (req.query.sortBy as string) || 'dateCreation';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';
    const typeCompte = req.query.typeCompte as any;
    const search = req.query.search as string;

    const result = await this.compteService.getComptesPaginated({
      page,
      limit,
      sortBy: sortBy as any,
      sortOrder,
      typeCompte,
      search,
    });

    const dataWithStatut = result.data.map((compte) => ({
      id: compte.id,
      numeroCompte: compte.numeroCompte,
      clientId: compte.clientId,
      typeCompte: compte.typeCompte,
      solde: compte.solde,
      joursBloquage: compte.joursBloquage,
      dateDeblocage: compte.dateDeblocage,
      deletedAt: compte.deletedAt,
      dateCreation: compte.dateCreation,
      dateModification: compte.dateModification,
      statut: compte.getStatut(),
      statutLabel: compte.getStatutLabel(),
      joursRestants: compte.getJoursRestants(),
      isBloque: compte.isBloque(),
    }));

    res.status(200).json({
      success: true,
      data: {
        ...result,
        data: dataWithStatut,
      },
    });
  });

  public getRecentComptes = asyncHandler(async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 5;
    const comptes = await this.compteService.getRecentComptes(limit);

    const comptesWithStatut = comptes.map((compte) => ({
      id: compte.id,
      numeroCompte: compte.numeroCompte,
      clientId: compte.clientId,
      typeCompte: compte.typeCompte,
      solde: compte.solde,
      joursBloquage: compte.joursBloquage,
      dateDeblocage: compte.dateDeblocage,
      deletedAt: compte.deletedAt,
      dateCreation: compte.dateCreation,
      dateModification: compte.dateModification,
      statut: compte.getStatut(),
      statutLabel: compte.getStatutLabel(),
      joursRestants: compte.getJoursRestants(),
      isBloque: compte.isBloque(),
    }));

    res.status(200).json({
      success: true,
      data: comptesWithStatut,
    });
  });

  public getCompteById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const compte = await this.compteService.getCompteById(id);

    res.status(200).json({
      success: true,
      data: {
        id: compte.id,
        numeroCompte: compte.numeroCompte,
        clientId: compte.clientId,
        typeCompte: compte.typeCompte,
        solde: compte.solde,
        joursBloquage: compte.joursBloquage,
        dateDeblocage: compte.dateDeblocage,
        deletedAt: compte.deletedAt,
        dateCreation: compte.dateCreation,
        dateModification: compte.dateModification,
        statut: compte.getStatut(),
        statutLabel: compte.getStatutLabel(),
        joursRestants: compte.getJoursRestants(),
        isBloque: compte.isBloque(),
      },
    });
  });

  public getComptesByClientId = asyncHandler(async (req: Request, res: Response) => {
    const { clientId } = req.params;
    const comptes = await this.compteService.getComptesByClientId(clientId);

    const comptesWithStatut = comptes.map((compte) => ({
      id: compte.id,
      numeroCompte: compte.numeroCompte,
      clientId: compte.clientId,
      typeCompte: compte.typeCompte,
      solde: compte.solde,
      joursBloquage: compte.joursBloquage,
      dateDeblocage: compte.dateDeblocage,
      deletedAt: compte.deletedAt,
      dateCreation: compte.dateCreation,
      dateModification: compte.dateModification,
      statut: compte.getStatut(),
      statutLabel: compte.getStatutLabel(),
      joursRestants: compte.getJoursRestants(),
      isBloque: compte.isBloque(),
    }));

    res.status(200).json({
      success: true,
      data: comptesWithStatut,
    });
  });

  public createCompte = asyncHandler(async (req: Request, res: Response) => {
    const compte = await this.compteService.createCompte(req.body);

    res.status(201).json({
      success: true,
      data: {
        id: compte.id,
        numeroCompte: compte.numeroCompte,
        clientId: compte.clientId,
        typeCompte: compte.typeCompte,
        solde: compte.solde,
        joursBloquage: compte.joursBloquage,
        dateDeblocage: compte.dateDeblocage,
        deletedAt: compte.deletedAt,
        dateCreation: compte.dateCreation,
        dateModification: compte.dateModification,
        statut: compte.getStatut(),
        statutLabel: compte.getStatutLabel(),
        joursRestants: compte.getJoursRestants(),
        isBloque: compte.isBloque(),
      },
    });
  });

  public createCompteWithClient = asyncHandler(async (req: Request, res: Response) => {
    const { client, compte, numeroCompte } = req.body;
    const result = await this.compteService.createCompteWithClient(client, compte, numeroCompte);

    res.status(201).json({
      success: true,
      data: {
        client: result.client,
        compte: {
          id: result.compte.id,
          numeroCompte: result.compte.numeroCompte,
          clientId: result.compte.clientId,
          typeCompte: result.compte.typeCompte,
          solde: result.compte.solde,
          joursBloquage: result.compte.joursBloquage,
          dateDeblocage: result.compte.dateDeblocage,
          deletedAt: result.compte.deletedAt,
          dateCreation: result.compte.dateCreation,
          dateModification: result.compte.dateModification,
          statut: result.compte.getStatut(),
          statutLabel: result.compte.getStatutLabel(),
          joursRestants: result.compte.getJoursRestants(),
          isBloque: result.compte.isBloque(),
        },
      },
    });
  });

  public generateNumeroCompte = asyncHandler(async (req: Request, res: Response) => {
    const numeroCompte = await this.compteService.generateNumeroCompte();
    res.status(200).json({
      success: true,
      data: { numeroCompte },
    });
  });

  public updateCompte = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const compte = await this.compteService.updateCompte(id, req.body);

    res.status(200).json({
      success: true,
      data: {
        id: compte.id,
        numeroCompte: compte.numeroCompte,
        clientId: compte.clientId,
        typeCompte: compte.typeCompte,
        solde: compte.solde,
        joursBloquage: compte.joursBloquage,
        dateDeblocage: compte.dateDeblocage,
        deletedAt: compte.deletedAt,
        dateCreation: compte.dateCreation,
        dateModification: compte.dateModification,
        statut: compte.getStatut(),
        statutLabel: compte.getStatutLabel(),
        joursRestants: compte.getJoursRestants(),
        isBloque: compte.isBloque(),
      },
    });
  });

  public softDeleteCompte = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await this.compteService.softDeleteCompte(id);
    res.status(204).send();
  });

  public restoreCompte = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await this.compteService.restoreCompte(id);
    res.status(200).json({
      success: true,
      message: 'Compte restauré avec succès',
    });
  });
}