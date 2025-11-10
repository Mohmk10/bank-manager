import { Request, Response } from 'express';
import { ITransactionService } from '../services/interfaces/ITransactionService';
import { asyncHandler } from '../middlewares/asyncHandler.middleware';

export class TransactionController {
  constructor(private readonly transactionService: ITransactionService) {}

  public getAllTransactions = asyncHandler(async (req: Request, res: Response) => {
    const transactions = await this.transactionService.getAllTransactions();
    res.status(200).json({
      success: true,
      data: transactions,
    });
  });

  public getRecentTransactions = asyncHandler(async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 5;
    const transactions = await this.transactionService.getRecentTransactions(limit);
    res.status(200).json({
      success: true,
      data: transactions,
    });
  });

  public getTransactionById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const transaction = await this.transactionService.getTransactionById(id);
    res.status(200).json({
      success: true,
      data: transaction,
    });
  });

  public getTransactionsByCompte = asyncHandler(async (req: Request, res: Response) => {
    const { compteId } = req.params;
    const transactions = await this.transactionService.getTransactionsByCompte(compteId);
    res.status(200).json({
      success: true,
      data: transactions,
    });
  });

  public createTransaction = asyncHandler(async (req: Request, res: Response) => {
    const transaction = await this.transactionService.createTransaction(req.body);
    res.status(201).json({
      success: true,
      data: transaction,
    });
  });

  public generateIdTransaction = asyncHandler(async (req: Request, res: Response) => {
    const idTransaction = await this.transactionService.generateIdTransaction();
    res.status(200).json({
      success: true,
      data: { idTransaction },
    });
  });
}