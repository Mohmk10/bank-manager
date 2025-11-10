import { ApiClient } from './api';

export interface DashboardStats {
  totalComptes: number;
  soldeTotal: number;
  transactionsAujourdhui: number;
}

export class DashboardService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  async getStats(): Promise<DashboardStats> {
    const response = await this.api.get<DashboardStats>('/dashboard/stats');
    return response.data || { totalComptes: 0, soldeTotal: 0, transactionsAujourdhui: 0 };
  }
}