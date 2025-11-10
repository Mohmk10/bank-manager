import { ActionButton } from "../components/ActionButton";
import { Navbar } from "../components/Navbar";
import { StatCard } from "../components/StatCard";
import { AuthService } from "../services/AuthService";
import { ClientService } from "../services/ClientService";
import { CompteService, type Compte } from "../services/CompteService";
import {
  DashboardService,
  type DashboardStats,
} from "../services/DashboardService";
import {
  TransactionService,
  type Transaction,
} from "../services/TransactionService";
import type { IPage } from "./Page.interface";

export class DashboardPage implements IPage {
  private dashboardService: DashboardService;
  private compteService: CompteService;
  private transactionService: TransactionService;
  private clientService: ClientService;
  private stats: DashboardStats | null = null;
  private recentComptes: Compte[] = [];
  private recentTransactions: Transaction[] = [];
  private clients: Map<string, any> = new Map();

  constructor() {
    this.dashboardService = new DashboardService();
    this.compteService = new CompteService();
    this.transactionService = new TransactionService();
    this.clientService = new ClientService();
  }

  render(): string {
    const navbar = new Navbar({ activePage: "dashboard" });

    return `
      ${navbar.render()}
      
      <div class="min-h-screen bg-base-200 p-6">
        <div class="max-w-7xl mx-auto">
          <h1 class="text-4xl font-bold text-gray-800 mb-8">Tableau de bord</h1>

          <div id="stats-cards" class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="flex justify-center">
              <span class="loading loading-spinner loading-lg"></span>
            </div>
          </div>

          <div class="mb-8">
            <h2 class="text-2xl font-bold text-gray-800 mb-4">Actions rapides</h2>
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4" id="action-buttons">
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-[1fr_450px] gap-6">
            <div class="bg-white rounded-lg shadow-md p-6">
              <div class="flex justify-between items-center mb-4">
                <h2 class="text-xl font-bold text-gray-800">Transactions récentes</h2>
                <a href="/transactions" data-link class="text-primary hover:underline text-sm">Voir tout</a>
              </div>
              <div id="transactions-list" flex items-center justify-center">
                <span class="loading loading-spinner loading-lg"></span>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-md p-6">
              <div class="flex justify-between items-center mb-4">
                <h2 class="text-xl font-bold text-gray-800">Comptes récents</h2>
                <a href="/comptes" data-link class="text-primary hover:underline text-sm">Voir tout</a>
              </div>
              <div id="comptes-list"  flex items-center justify-center">
                <span class="loading loading-spinner loading-lg"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  async afterRender(): Promise<void> {
    await this.loadClients();
    await this.loadData();
    this.renderActionButtons();
    this.attachEventListeners();
  }

  private async loadClients(): Promise<void> {
    try {
      const clients = await this.clientService.getAllClients();
      clients.forEach((client) => {
        this.clients.set(client.id, client);
      });
    } catch (error) {
      console.error("Error loading clients:", error);
    }
  }

  private async loadData(): Promise<void> {
    try {
      const [stats, comptes, transactions] = await Promise.all([
        this.dashboardService.getStats(),
        this.compteService.getRecentComptes(5),
        this.transactionService.getRecentTransactions(5),
      ]);

      this.stats = stats;
      this.recentComptes = comptes;
      this.recentTransactions = transactions;

      this.renderStats();
      this.renderRecentComptes();
      this.renderRecentTransactions();
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
  }

  private getTitulaireNom(clientId: string): string {
    const client = this.clients.get(clientId);
    if (client) {
      return `${client.prenom} ${client.nom}`;
    }
    return "Chargement...";
  }

  private renderStats(): void {
    if (!this.stats) return;

    const statsContainer = document.getElementById("stats-cards");
    if (!statsContainer) return;

    const cards = [
      new StatCard({
        icon: "💳",
        iconBgColor: "bg-blue-500",
        label: "Total des comptes",
        value: this.stats.totalComptes,
      }),
      new StatCard({
        icon: "💰",
        iconBgColor: "bg-green-500",
        label: "Solde total",
        value: `${this.formatMontant(this.stats.soldeTotal)} FCFA`,
      }),
      new StatCard({
        icon: "🔄",
        iconBgColor: "bg-cyan-500",
        label: "Transactions (aujourd'hui)",
        value: this.stats.transactionsAujourdhui,
      }),
    ];

    statsContainer.innerHTML = cards.map((card) => card.render()).join("");
  }

  private renderActionButtons(): void {
    const container = document.getElementById("action-buttons");
    if (!container) return;

    const buttons = [
      new ActionButton({
        text: "Créer un compte",
        icon: "➕",
        variant: "primary",
        href: "/comptes/nouveau",
      }),
      new ActionButton({
        text: "Liste des comptes",
        icon: "📋",
        variant: "secondary",
        href: "/comptes",
      }),
      new ActionButton({
        text: "Nouvelle transaction",
        icon: "💸",
        variant: "secondary",
        href: "/transactions/nouvelle",
      }),
      new ActionButton({
        text: "Quitter",
        icon: "🚪",
        variant: "secondary",
        onClick: "window.handleLogout()",
      }),
    ];

    container.innerHTML = buttons.map((btn) => btn.render()).join("");
  }

  private renderRecentTransactions(): void {
    const container = document.getElementById("transactions-list");
    if (!container) return;

    if (this.recentTransactions.length === 0) {
      container.innerHTML =
        '<p class="text-center text-gray-500">Aucune transaction récente</p>';
      return;
    }

    container.innerHTML = `
    <div class="overflow-x-auto">
      <table class="table w-full">
        <thead>
          <tr class="bg-base-200">
            <th class="text-sm font-bold">ID</th>
            <th class="text-sm font-bold">Compte</th>
            <th class="text-sm font-bold">Type</th>
            <th class="text-sm font-bold">Montant</th>
            <th class="text-sm font-bold">Date</th>
            <th class="text-sm font-bold">Statut</th>
          </tr>
        </thead>
        <tbody>
          ${this.recentTransactions
            .map(
              (t) => `
            <tr class="hover:bg-gray-50">
              <td class="font-mono font-bold text-sm p-6">${
                t.idTransaction
              }</td>
              <td class="font-mono text-sm p-6">${t.numeroCompte}</td>
              <td class="p-6">
                <span class="badge ${
                  t.type === "DEPOT" ? "badge-success" : "badge-warning rounded-md"
                } badge-md rounded-md whitespace-nowrap">
                  ${t.type === "DEPOT" ? "💰 Dépôt" : "💸 Retrait"}
                </span>
              </td>
              <td class="font-bold ${
                t.type === "DEPOT" ? "text-green-600" : "text-red-600"
              } text-base whitespace-nowrap p-6">
                ${t.type === "DEPOT" ? "+" : "-"}${this.formatMontant(
                t.montant
              )}&nbsp;FCFA
              </td>
              <td class="text-sm 6">${this.formatDate(t.date)}</td>
              <td class="p-6">
                <span class="badge text-white badge-success badge-md rounded-md whitespace-nowrap">Complété</span>
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
  }

  private renderRecentComptes(): void {
    const container = document.getElementById("comptes-list");
    if (!container) return;

    if (this.recentComptes.length === 0) {
      container.innerHTML =
        '<p class="text-center text-gray-500">Aucun compte récent</p>';
      return;
    }

    container.innerHTML = `
    <div class="divide-y">
      ${this.recentComptes
        .map(
          (compte) => `
          <div class="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
            <div class="flex-1">
              <p class="font-bold text-gray-900 text-base mb-1">${this.getTitulaireNom(
                compte.clientId
              )}</p>
              <div class="flex items-center gap-3">
                <span class="badge ${
                  compte.typeCompte === "EPARGNE" ? "bg-cyan-500" : "bg-gray-500 rounded-md"
                } badge-lg rounded-md text-white">
                  ${
                    compte.typeCompte === "EPARGNE" ? "💰 Épargne" : "💳 Chèque"
                  }
                </span>
                <span class="text-sm text-gray-600 font-mono">${
                  compte.numeroCompte
                }</span>
              </div>
            </div>
            <div class="text-right ml-4">
              <div class="text-lg font-bold text-primary whitespace-nowrap">
                ${this.formatMontant(compte.solde)} FCFA
              </div>
            </div>
          </div>
        `
        )
        .join("")}
    </div>
  `;
  }

  private formatMontant(montant: number): string {
    return new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(montant);
  }

  private formatDate(date: string): string {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  private attachEventListeners(): void {
    (window as any).handleLogout = () => {
      const authService = new AuthService();
      authService.logout();
    };
  }
}
