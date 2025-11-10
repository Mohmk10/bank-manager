import { Request, Response } from 'express';
import { IClientService } from '../services/interfaces/IClientService';
import { asyncHandler } from '../middlewares/asyncHandler.middleware';

export class ClientController {
  constructor(private readonly clientService: IClientService) {}

  public getAllClients = asyncHandler(async (req: Request, res: Response) => {
    const clients = await this.clientService.getAllClients();
    res.status(200).json({
      success: true,
      data: clients,
    });
  });

  public getClientById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const client = await this.clientService.getClientById(id);
    res.status(200).json({
      success: true,
      data: client,
    });
  });

  public createClient = asyncHandler(async (req: Request, res: Response) => {
    const client = await this.clientService.createClient(req.body);
    res.status(201).json({
      success: true,
      data: client,
    });
  });

  public updateClient = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const client = await this.clientService.updateClient(id, req.body);
    res.status(200).json({
      success: true,
      data: client,
    });
  });

  public deleteClient = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await this.clientService.deleteClient(id);
    res.status(204).send();
  });
}