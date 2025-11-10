export interface DashboardStats {
  totalComptes: number;
  soldeTotal: number;
  transactionsAujourdhui: number;
}

export interface IDashboardService {
  getStats(): Promise<DashboardStats>;
}