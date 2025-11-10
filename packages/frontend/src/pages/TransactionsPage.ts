import { Navbar } from "../components/Navbar";
import { CompteService, type Compte } from "../services/CompteService";
import {
  TransactionService,
  type Transaction,
} from "../services/TransactionService";
import type { IPage } from "./Page.interface";

export class TransactionsPage implements IPage {
  private transactionService: TransactionService;
  private compteService: CompteService;
  private transactions: Transaction[] = [];
  private filteredTransactions: Transaction[] = [];
  private comptes: Compte[] = [];
  private currentPage: number = 1;
  private limit: number = 5;
  private totalPages: number = 0;

  constructor() {
    this.transactionService = new TransactionService();
    this.compteService = new CompteService();
  }

  render(): string {
    const navbar = new Navbar({ activePage: "dashboard" });

    return `
      ${navbar.render()}
      
      <div class="min-h-screen bg-base-200 p-6">
        <div class="max-w-7xl mx-auto">
          <div class="flex justify-between items-center mb-8">
            <h1 class="text-4xl font-bold text-gray-800">Toutes les transactions</h1>
            <button onclick="window.openCreateTransactionModal()" class="btn btn-primary gap-2">
              💸 Nouvelle transaction
            </button>
          </div>

          <div id="filters-section" class="hidden bg-white rounded-lg shadow-md p-4 mb-6">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div class="form-control">
                <input 
                  type="text" 
                  id="search-input"
                  placeholder="Rechercher par ID ou compte..." 
                  class="input input-bordered w-full"
                />
              </div>
              <div class="form-control">
                <select id="type-filter" class="select select-bordered w-full">
                  <option value="">Tous les types</option>
                  <option value="DEPOT">Dépôt</option>
                  <option value="RETRAIT">Retrait</option>
                </select>
              </div>
              <div class="form-control">
                <select id="statut-filter" class="select select-bordered w-full">
                  <option value="">Tous les statuts</option>
                  <option value="COMPLETE">Complété</option>
                  <option value="EN_ATTENTE">En attente</option>
                  <option value="ECHOUE">Échoué</option>
                </select>
              </div>
              <div class="form-control">
                <button onclick="window.applyTransactionFilters()" class="btn btn-primary w-full">
                  🔍 Filtrer
                </button>
              </div>
            </div>
          </div>

          <div id="loading" class="flex justify-center py-8">
            <span class="loading loading-spinner loading-lg"></span>
          </div>

          <div id="transactions-container" class="hidden bg-white rounded-lg shadow-md overflow-hidden">
            <div class="overflow-x-auto">
              <table class="table table-zebra w-full">
                <thead class="bg-primary text-white">
                  <tr>
                    <th class="text-sm font-bold">ID</th>
                    <th class="text-sm font-bold">Compte</th>
                    <th class="text-sm font-bold">Type</th>
                    <th class="text-sm font-bold">Montant</th>
                    <th class="text-sm font-bold">Date</th>
                    <th class="text-sm font-bold">Statut</th>
                  </tr>
                </thead>
                <tbody id="transactions-list">
                </tbody>
              </table>
            </div>

            <div id="pagination-container" class="p-4 flex justify-center border-t">
            </div>
          </div>

          <div id="empty-state" class="hidden text-center py-12 bg-white rounded-lg shadow-md">
            <div class="text-6xl mb-4">📊</div>
            <p class="text-xl text-gray-600 mb-4">Aucune transaction trouvée</p>
            <button onclick="window.openCreateTransactionModal()" class="btn btn-primary">
              Créer la première transaction
            </button>
          </div>
        </div>

        <dialog id="create_transaction_modal" class="modal">
          <div class="modal-box max-w-md">
            <h3 class="font-bold text-lg mb-4">Nouvelle transaction</h3>
            <form id="create-transaction-form" class="space-y-4">
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">ID Transaction</span>
                </label>
                <input 
                  type="text" 
                  name="idTransaction" 
                  placeholder="Ex: T001" 
                  class="input input-bordered" 
                  required 
                  pattern="T[0-9]{3,}"
                  title="Format: T suivi de chiffres (ex: T001)"
                />
              </div>
              
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Compte</span>
                </label>
                <select name="compteId" id="compte-select" class="select select-bordered" required>
                  <option value="">Sélectionner un compte</option>
                </select>
              </div>
              
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Type</span>
                </label>
                <select name="type" class="select select-bordered" required>
                  <option value="">Sélectionner un type</option>
                  <option value="DEPOT">Dépôt</option>
                  <option value="RETRAIT">Retrait</option>
                </select>
              </div>
              
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Montant (FCFA)</span>
                </label>
                <input 
                  type="number" 
                  name="montant" 
                  placeholder="0" 
                  class="input input-bordered" 
                  min="1"
                  step="1"
                  required
                />
              </div>

              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Statut</span>
                </label>
                <select name="statut" class="select select-bordered" required>
                  <option value="COMPLETE">Complété</option>
                  <option value="EN_ATTENTE">En attente</option>
                  <option value="ECHOUE">Échoué</option>
                </select>
              </div>

              <div class="modal-action">
                <button type="button" onclick="window.closeCreateTransactionModal()" class="btn">
                  Annuler
                </button>
                <button type="submit" class="btn btn-primary">
                  Créer
                </button>
              </div>
            </form>
          </div>
          <form method="dialog" class="modal-backdrop">
            <button>close</button>
          </form>
        </dialog>
      </div>
    `;
  }

  async afterRender(): Promise<void> {
    await this.loadData();
    this.attachEventListeners();
  }

  private async loadData(): Promise<void> {
    try {
      const [transactions, comptes] = await Promise.all([
        this.transactionService.getAllTransactions(),
        this.compteService.getAllComptes(),
      ]);

      this.transactions = transactions;
      this.filteredTransactions = [...transactions];
      this.comptes = comptes;
      this.totalPages = Math.ceil(
        this.filteredTransactions.length / this.limit
      );

      this.displayTransactions();
      this.populateCompteSelect();
    } catch (error) {
      console.error("Error loading data:", error);
      alert("Erreur lors du chargement des données");
    }
  }

  private populateCompteSelect(): void {
    const select = document.getElementById(
      "compte-select"
    ) as HTMLSelectElement;
    if (!select) return;

    const options = this.comptes.map(
      (compte) => `
        <option value="${compte.id}" data-numero="${compte.numeroCompte}">
          ${compte.numeroCompte} (${this.formatMontant(compte.solde)} FCFA)
        </option>
      `
    );

    select.innerHTML =
      '<option value="">Sélectionner un compte</option>' + options.join("");
  }

  private displayTransactions(): void {
    const loading = document.getElementById("loading");
    const container = document.getElementById("transactions-container");
    const emptyState = document.getElementById("empty-state");
    const transactionsList = document.getElementById("transactions-list");
    const filtersSection = document.getElementById("filters-section");

    if (loading) loading.classList.add("hidden");

    if (filtersSection) {
      if (this.transactions.length > 5) {
        filtersSection.classList.remove("hidden");
      } else {
        filtersSection.classList.add("hidden");
      }
    }

    if (this.filteredTransactions.length === 0) {
      if (container) container.classList.add("hidden");
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (container) container.classList.remove("hidden");
    if (emptyState) emptyState.classList.add("hidden");

    const start = (this.currentPage - 1) * this.limit;
    const end = start + this.limit;
    const pageTransactions = this.filteredTransactions.slice(start, end);

    if (transactionsList) {
      transactionsList.innerHTML = pageTransactions
        .map(
          (t) => `
          <tr class="hover:bg-gray-50">
            <td class="font-mono font-bold text-sm">${t.idTransaction}</td>
            <td class="font-mono text-sm">${t.numeroCompte}</td>
            <td>
              <span class="badge ${
                t.type === "DEPOT" ? "badge-success" : "badge-warning"
              } badge-lg rounded-md text-white whitespace-nowrap">
                ${t.type === "DEPOT" ? "💰 Dépôt" : "💸 Retrait"}
              </span>
            </td>
            <td class="font-bold ${
              t.type === "DEPOT" ? "text-green-600" : "text-red-600"
            } text-base whitespace-nowrap">
              ${t.type === "DEPOT" ? "+" : "-"}${this.formatMontant(
            t.montant
          )}&nbsp;FCFA
            </td>
            <td class="text-sm">${this.formatDateTime(t.date)}</td>
            <td>
              <span class="badge ${this.getStatutBadgeClass(
                t.statut
              )} badge-lg rounded-md text-white whitespace-nowrap">
                ${this.getStatutLabel(t.statut)}
              </span>
            </td>
          </tr>
        `
        )
        .join("");
    }

    this.displayPagination();
  }

  private displayPagination(): void {
    const container = document.getElementById("pagination-container");
    if (!container) return;

    if (this.totalPages <= 1) {
      container.classList.add("hidden");
      return;
    }

    container.classList.remove("hidden");

    const buttons = [];

    
    buttons.push(`
    <button 
      onclick="window.goToPageTransactions(${this.currentPage - 1})"
      class="btn btn-sm ${this.currentPage === 1 ? "btn-disabled" : ""} mx-2"
      ${this.currentPage === 1 ? "disabled" : ""}
    >
      Précédent
    </button>
  `);

    
    for (let i = 1; i <= this.totalPages; i++) {
      buttons.push(`
      <button 
        onclick="window.goToPageTransactions(${i})"
        class="btn btn-sm ${i === this.currentPage ? "btn-primary" : ""} mx-2"
      >
        ${i}
      </button>
    `);
    }

    // Bouton Suivant
    buttons.push(`
    <button 
      onclick="window.goToPageTransactions(${this.currentPage + 1})"
      class="btn btn-sm ${
        this.currentPage === this.totalPages ? "btn-disabled" : ""
      }"
      ${this.currentPage === this.totalPages ? "disabled" : ""}
    >
      Suivant
    </button>
  `);

    container.innerHTML = `<div class="join">${buttons.join("")}</div>`;
  }

  private getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case "COMPLETE":
        return "badge-success";
      case "EN_ATTENTE":
        return "badge-warning";
      case "ECHOUE":
        return "badge-error";
      default:
        return "badge-ghost";
    }
  }

  private getStatutLabel(statut: string): string {
    switch (statut) {
      case "COMPLETE":
        return "✅ Complété";
      case "EN_ATTENTE":
        return "⏳ En attente";
      case "ECHOUE":
        return "❌ Échoué";
      default:
        return statut;
    }
  }

  private formatMontant(montant: number): string {
    return new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(montant);
  }

  private formatDateTime(date: string): string {
    return new Date(date).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  private attachEventListeners(): void {
    (window as any).openCreateTransactionModal = () => {
      const modal = document.getElementById(
        "create_transaction_modal"
      ) as HTMLDialogElement;
      modal?.showModal();
    };

    (window as any).closeCreateTransactionModal = () => {
      const modal = document.getElementById(
        "create_transaction_modal"
      ) as HTMLDialogElement;
      modal?.close();
      const form = document.getElementById(
        "create-transaction-form"
      ) as HTMLFormElement;
      form?.reset();
    };

    (window as any).applyTransactionFilters = () => {
      this.handleFilters();
    };

    (window as any).goToPageTransactions = (page: number) => {
      this.currentPage = page;
      this.displayTransactions();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const createForm = document.getElementById(
      "create-transaction-form"
    ) as HTMLFormElement;
    if (createForm) {
      createForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        await this.handleCreateTransaction(createForm);
      });
    }

    const searchInput = document.getElementById(
      "search-input"
    ) as HTMLInputElement;
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        this.handleFilters();
      });
    }
  }

  private handleFilters(): void {
    const searchInput = document.getElementById(
      "search-input"
    ) as HTMLInputElement;
    const typeFilter = document.getElementById(
      "type-filter"
    ) as HTMLSelectElement;
    const statutFilter = document.getElementById(
      "statut-filter"
    ) as HTMLSelectElement;

    const searchTerm = searchInput?.value.toLowerCase() || "";
    const typeValue = typeFilter?.value || "";
    const statutValue = statutFilter?.value || "";

    this.filteredTransactions = this.transactions.filter((transaction) => {
      const matchesSearch =
        transaction.idTransaction.toLowerCase().includes(searchTerm) ||
        transaction.numeroCompte.toLowerCase().includes(searchTerm);

      const matchesType = typeValue === "" || transaction.type === typeValue;
      const matchesStatut =
        statutValue === "" || transaction.statut === statutValue;

      return matchesSearch && matchesType && matchesStatut;
    });

    this.currentPage = 1;
    this.totalPages = Math.ceil(this.filteredTransactions.length / this.limit);
    this.displayTransactions();
  }

  private async handleCreateTransaction(form: HTMLFormElement): Promise<void> {
    const formData = new FormData(form);
    const compteSelect = document.getElementById(
      "compte-select"
    ) as HTMLSelectElement;
    const selectedOption = compteSelect.options[compteSelect.selectedIndex];
    const numeroCompte = selectedOption.getAttribute("data-numero") || "";

    const transactionData = {
      idTransaction: formData.get("idTransaction") as string,
      compteId: formData.get("compteId") as string,
      numeroCompte: numeroCompte,
      type: formData.get("type") as "DEPOT" | "RETRAIT",
      montant: parseFloat(formData.get("montant") as string),
      statut: formData.get("statut") as "COMPLETE" | "EN_ATTENTE" | "ECHOUE",
    };

    try {
      await this.transactionService.createTransaction(transactionData);
      (window as any).closeCreateTransactionModal();
      await this.loadData();
      alert("Transaction créée avec succès !");
    } catch (error: any) {
      alert(error.message || "Erreur lors de la création de la transaction");
    }
  }
}
