import { Request, Response } from 'express';
import { IDashboardService } from '../services/interfaces/IDashboardService';
import { asyncHandler } from '../middlewares/asyncHandler.middleware';

export class DashboardController {
  constructor(private readonly dashboardService: IDashboardService) {}

  public getStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await this.dashboardService.getStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  });
}