import { ClientService, type Client } from "../services/ClientService";
import { CompteService, type Compte } from "../services/CompteService";
import {
  TransactionService,
  type Transaction,
} from "../services/TransactionService";
import type { IPage } from "./Page.interface";

interface TransactionWithSolde extends Transaction {
  soldeApres: number;
}

export class CompteDetailsPage implements IPage {
  private compteService: CompteService;
  private transactionService: TransactionService;
  private clientService: ClientService;
  private compte: Compte | null = null;
  private client: Client | null = null;
  private transactions: TransactionWithSolde[] = [];
  private filteredTransactions: TransactionWithSolde[] = [];
  private currentPage: number = 1;
  private limit: number = 5;
  private totalPages: number = 0;
  private compteId: string;

  constructor() {
    this.compteService = new CompteService();
    this.transactionService = new TransactionService();
    this.clientService = new ClientService();

    const pathParts = window.location.pathname.split("/");
    this.compteId = pathParts[2];
  }

  render(): string {
    return `
      <div class="min-h-screen bg-gray-50 p-8">
        <div class="max-w-7xl mx-auto">
          <div class="flex justify-between items-center mb-8">
            <h1 class="text-4xl font-bold text-gray-900">Détails du compte</h1>
            <div class="flex gap-4">
              <a href="/comptes" data-link class="btn btn-ghost gap-2">
                ← Retour
              </a>
              <button onclick="window.goToTransaction()" class="btn btn-primary gap-2">
                Nouvelle transaction
              </button>
            </div>
          </div>

          <div id="loading" class="flex justify-center py-12">
            <span class="loading loading-spinner loading-lg"></span>
          </div>

          <div id="content" class="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8">
            <div class="space-y-6">
              <div class="bg-white rounded-lg shadow-sm p-6">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Informations du compte</h2>
                
                <div class="space-y-3">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">N° Compte:</span>
                    <span id="info-numero" class="font-mono font-bold text-primary"></span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Titulaire:</span>
                    <span id="info-titulaire" class="font-semibold"></span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Type:</span>
                    <span id="info-type"></span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Solde actuel:</span>
                    <span id="info-solde" class="font-bold text-green-600 text-xl"></span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Date de création:</span>
                    <span id="info-date-creation" class="font-semibold"></span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Statut:</span>
                    <span id="info-statut"></span>
                  </div>
                  <div id="info-deblocage-container" class="flex justify-between items-center">
                    <span class="text-gray-600">Date de déblocage:</span>
                    <span id="info-deblocage" class="font-semibold"></span>
                  </div>
                </div>

                <div class="flex gap-4 mt-6 pt-6 border-t">
                  <button onclick="window.openEditModal()" class="btn btn-warning gap-2 flex-1">
                    ✏️ Modifier
                  </button>
                  <button onclick="window.deleteCompte()" class="btn btn-error gap-2 flex-1">
                    🗑️ Supprimer
                  </button>
                </div>
              </div>

              <div class="bg-white rounded-lg shadow-sm p-6">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Statistiques</h2>
                
                <div class="space-y-3">
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Total des dépôts:</span>
                    <span id="stat-depots" class="font-bold text-green-600"></span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Total des retraits:</span>
                    <span id="stat-retraits" class="font-bold text-red-600"></span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Nombre de transactions:</span>
                    <span id="stat-nombre" class="font-bold"></span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-gray-600">Dernière transaction:</span>
                    <span id="stat-derniere" class="font-semibold"></span>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex justify-between items-center mb-6">
                <h2 class="text-2xl font-bold text-gray-900">Historique des transactions</h2>
                <div class="flex gap-2">
                  <button onclick="window.openFilterModal()" class="btn btn-sm btn-outline gap-2">
                    🔽 Filtrer
                  </button>
                  <button onclick="window.exportCSV()" class="btn btn-sm btn-outline gap-2">
                    📥 Exporter
                  </button>
                </div>
              </div>

              <div id="transactions-container">
                    <div class="overflow-x-auto">
                      <table class="table w-full">
                        <thead>
                          <tr class="bg-base-200">
                            <th class="text-sm font-bold">ID</th>
                            <th class="text-sm font-bold">Date</th>
                            <th class="text-sm font-bold">Type</th>
                            <th class="text-sm font-bold">Montant</th>
                            <th class="text-sm font-bold">Solde après</th>
                            <th class="text-sm font-bold">Description</th>
                          </tr>
                        </thead>
                        <tbody id="transactions-list">
                        </tbody>
                      </table>
                    </div>

                    <div id="pagination-container" class="mt-4 flex justify-center">
                    </div>
                </div>

                <div id="pagination-container" class="mt-4 flex justify-center">
                </div>
              </div>

              <div id="empty-transactions" class="hidden text-center py-12">
                <div class="text-6xl mb-4">📊</div>
                <p class="text-gray-600">Aucune transaction pour ce compte</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Modal Modifier Client -->
        <dialog id="edit_modal" class="modal">
          <div class="modal-box max-w-md">
            <h3 class="font-bold text-lg mb-4">Modifier les informations du titulaire</h3>
            <form id="edit-form" class="space-y-4">
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Prénom</span>
                </label>
                <input type="text" id="edit-prenom" name="prenom" class="input input-bordered" required />
              </div>
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Nom</span>
                </label>
                <input type="text" id="edit-nom" name="nom" class="input input-bordered" required />
              </div>
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Email</span>
                </label>
                <input type="email" id="edit-email" name="email" class="input input-bordered" required />
              </div>
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Téléphone</span>
                </label>
                <input type="tel" id="edit-telephone" name="telephone" class="input input-bordered" required />
              </div>
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Adresse</span>
                </label>
                <textarea id="edit-adresse" name="adresse" class="textarea textarea-bordered"></textarea>
              </div>
              <div class="modal-action">
                <button type="button" onclick="window.closeEditModal()" class="btn">Annuler</button>
                <button type="submit" class="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
          <form method="dialog" class="modal-backdrop">
            <button>close</button>
          </form>
        </dialog>

        <!-- Modal Filtrer -->
        <dialog id="filter_modal" class="modal">
          <div class="modal-box max-w-md">
            <h3 class="font-bold text-lg mb-4">Filtrer les transactions</h3>
            <form id="filter-form" class="space-y-4">
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Type</span>
                </label>
                <select id="filter-type" class="select select-bordered">
                  <option value="">Tous</option>
                  <option value="DEPOT">Dépôt</option>
                  <option value="RETRAIT">Retrait</option>
                </select>
              </div>
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Date de début</span>
                </label>
                <input type="date" id="filter-date-debut" class="input input-bordered" />
              </div>
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Date de fin</span>
                </label>
                <input type="date" id="filter-date-fin" class="input input-bordered" />
              </div>
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Montant minimum</span>
                </label>
                <input type="number" id="filter-montant-min" class="input input-bordered" min="0" />
              </div>
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-semibold">Montant maximum</span>
                </label>
                <input type="number" id="filter-montant-max" class="input input-bordered" min="0" />
              </div>
              <div class="modal-action">
                <button type="button" onclick="window.resetFilters()" class="btn">Réinitialiser</button>
                <button type="button" onclick="window.closeFilterModal()" class="btn">Annuler</button>
                <button type="submit" class="btn btn-primary">Appliquer</button>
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
      this.compte = await this.compteService.getCompteById(this.compteId);

      if (!this.compte) {
        alert("Compte introuvable");
        window.location.href = "/comptes";
        return;
      }

      this.client = await this.clientService.getClientById(
        this.compte.clientId
      );
      const transactionsRaw =
        await this.transactionService.getTransactionsByCompte(this.compteId);

      this.transactions = this.calculateSoldeApres(transactionsRaw);
      this.filteredTransactions = [...this.transactions];
      this.totalPages = Math.ceil(
        this.filteredTransactions.length / this.limit
      );

      this.displayCompteInfo();
      this.displayStatistics();
      this.displayTransactions();

      document.getElementById("loading")?.classList.add("hidden");
      document.getElementById("content")?.classList.remove("hidden");
    } catch (error) {
      console.error("Error loading data:", error);
      alert("Erreur lors du chargement des données");
      window.location.href = "/comptes";
    }
  }

  private calculateSoldeApres(
    transactions: Transaction[]
  ): TransactionWithSolde[] {
    if (!this.compte || transactions.length === 0) return [];

    const sorted = [...transactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    let soldeActuel = this.compte.solde;
    const result: TransactionWithSolde[] = [];

    for (const transaction of sorted) {
      result.push({
        ...transaction,
        soldeApres: soldeActuel,
      });

      if (transaction.type === "DEPOT") {
        soldeActuel -= transaction.montant;
      } else {
        soldeActuel += transaction.montant;
      }
    }

    return result;
  }

  private displayCompteInfo(): void {
    if (!this.compte || !this.client) return;

    const nomComplet = `${this.client.prenom} ${this.client.nom}`;

    document.getElementById("info-numero")!.textContent =
      this.compte.numeroCompte;
    document.getElementById("info-titulaire")!.textContent = nomComplet;

    const typeSpan = document.getElementById("info-type")!;
    typeSpan.innerHTML = `
      <span class="badge ${
        this.compte.typeCompte === "EPARGNE" ? "bg-cyan-500" : "bg-gray-500"
      } text-white">
        ${this.compte.typeCompte === "EPARGNE" ? "Épargne" : "Chèque"}
      </span>
    `;

    document.getElementById("info-solde")!.textContent = `${this.formatMontant(
      this.compte.solde
    )} FCFA`;
    document.getElementById("info-date-creation")!.textContent =
      this.formatDate(this.compte.dateCreation);

    const statutSpan = document.getElementById("info-statut")!;
    statutSpan.innerHTML = `
      <span class="badge ${
        this.compte.isBloque ? "bg-yellow-500" : "bg-green-500"
      } text-white">
        ${this.compte.statutLabel}
      </span>
    `;

    const deblocageContainer = document.getElementById(
      "info-deblocage-container"
    )!;
    if (this.compte.isBloque && this.compte.dateDeblocage) {
      deblocageContainer.classList.remove("hidden");
      document.getElementById("info-deblocage")!.textContent = this.formatDate(
        this.compte.dateDeblocage
      );
    } else {
      deblocageContainer.classList.add("hidden");
    }
  }

  private displayStatistics(): void {
    const depots = this.transactions.filter((t) => t.type === "DEPOT");
    const retraits = this.transactions.filter((t) => t.type === "RETRAIT");

    const totalDepots = depots.reduce((sum, t) => sum + t.montant, 0);
    const totalRetraits = retraits.reduce((sum, t) => sum + t.montant, 0);

    document.getElementById("stat-depots")!.textContent = `${this.formatMontant(
      totalDepots
    )} FCFA`;
    document.getElementById(
      "stat-retraits"
    )!.textContent = `${this.formatMontant(totalRetraits)} FCFA`;
    document.getElementById("stat-nombre")!.textContent =
      this.transactions.length.toString();

    if (this.transactions.length > 0) {
      document.getElementById("stat-derniere")!.textContent = this.formatDate(
        this.transactions[0].date
      );
    } else {
      document.getElementById("stat-derniere")!.textContent = "Aucune";
    }
  }

  private displayTransactions(): void {
    const transactionsContainer = document.getElementById(
      "transactions-container"
    );
    const emptyState = document.getElementById("empty-transactions");
    const transactionsList = document.getElementById("transactions-list");

    if (this.filteredTransactions.length === 0) {
      transactionsContainer?.classList.add("hidden");
      emptyState?.classList.remove("hidden");
      return;
    }

    transactionsContainer?.classList.remove("hidden");
    emptyState?.classList.add("hidden");

    const start = (this.currentPage - 1) * this.limit;
    const end = start + this.limit;
    const pageTransactions = this.filteredTransactions.slice(start, end);

    if (transactionsList) {
      transactionsList.innerHTML = pageTransactions
        .map(
          (t) => `
        <tr class="hover:bg-gray-50">
          <td class="font-mono text-sm font-semibold">${t.idTransaction}</td>
          <td class="text-sm">${this.formatDate(t.date)}</td>
          <td>
            <span class="badge ${
              t.type === "DEPOT" ? "badge-success" : "badge-error"
            } badge-md whitespace-nowrap">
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
          <td class="font-semibold text-base whitespace-nowrap">${this.formatMontant(
            t.soldeApres
          )}&nbsp;FCFA</td>
          <td class="text-sm max-w-xs truncate" title="${
            t.description || "-"
          }">${t.description || "-"}</td>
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
        onclick="window.goToPageDetails(${this.currentPage - 1})"
        class="btn btn-sm ${this.currentPage === 1 ? "btn-disabled" : ""}"
        ${this.currentPage === 1 ? "disabled" : ""}
      >
        Précédent
      </button>
    `);

    for (let i = 1; i <= this.totalPages; i++) {
      buttons.push(`
        <button 
          onclick="window.goToPageDetails(${i})"
          class="btn btn-sm ${i === this.currentPage ? "btn-primary" : ""}"
        >
          ${i}
        </button>
      `);
    }

    buttons.push(`
      <button 
        onclick="window.goToPageDetails(${this.currentPage + 1})"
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

  private formatMontant(montant: number): string {
    return new Intl.NumberFormat("fr-FR").format(montant);
  }

  private formatDate(date: string): string {
    return new Date(date).toLocaleDateString("fr-FR");
  }

  private attachEventListeners(): void {
    (window as any).goToTransaction = () => {
      window.location.href = `/comptes/${this.compteId}/transaction`;
    };

    (window as any).openEditModal = () => {
      if (!this.client) return;

      (document.getElementById("edit-prenom") as HTMLInputElement).value =
        this.client.prenom;
      (document.getElementById("edit-nom") as HTMLInputElement).value =
        this.client.nom;
      (document.getElementById("edit-email") as HTMLInputElement).value =
        this.client.email;
      (document.getElementById("edit-telephone") as HTMLInputElement).value =
        this.client.telephone;
      (document.getElementById("edit-adresse") as HTMLTextAreaElement).value =
        this.client.adresse || "";

      (document.getElementById("edit_modal") as HTMLDialogElement)?.showModal();
    };

    (window as any).closeEditModal = () => {
      (document.getElementById("edit_modal") as HTMLDialogElement)?.close();
    };

    (window as any).deleteCompte = async () => {
      if (
        confirm(
          "Êtes-vous sûr de vouloir supprimer ce compte ? Cette action est irréversible."
        )
      ) {
        try {
          await this.compteService.deleteCompte(this.compteId);
          alert("Compte supprimé avec succès !");
          window.location.href = "/comptes";
        } catch (error: any) {
          alert(error.message || "Erreur lors de la suppression");
        }
      }
    };

    (window as any).openFilterModal = () => {
      (
        document.getElementById("filter_modal") as HTMLDialogElement
      )?.showModal();
    };

    (window as any).closeFilterModal = () => {
      (document.getElementById("filter_modal") as HTMLDialogElement)?.close();
    };

    (window as any).resetFilters = () => {
      (document.getElementById("filter-form") as HTMLFormElement)?.reset();
      this.filteredTransactions = [...this.transactions];
      this.currentPage = 1;
      this.totalPages = Math.ceil(
        this.filteredTransactions.length / this.limit
      );
      this.displayTransactions();
      (window as any).closeFilterModal();
    };

    (window as any).goToPageDetails = (page: number) => {
      this.currentPage = page;
      this.displayTransactions();
    };

    (window as any).exportCSV = () => {
      this.handleExportCSV();
    };

    const editForm = document.getElementById("edit-form") as HTMLFormElement;
    if (editForm) {
      editForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        await this.handleEditClient(editForm);
      });
    }

    const filterForm = document.getElementById(
      "filter-form"
    ) as HTMLFormElement;
    if (filterForm) {
      filterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.handleFilter(filterForm);
      });
    }
  }

  private async handleEditClient(form: HTMLFormElement): Promise<void> {
    if (!this.client) return;

    const formData = new FormData(form);
    const updateData = {
      prenom: formData.get("prenom") as string,
      nom: formData.get("nom") as string,
      email: formData.get("email") as string,
      telephone: formData.get("telephone") as string,
      adresse: (formData.get("adresse") as string) || undefined,
    };

    try {
      await this.clientService.updateClient(this.client.id, updateData);
      (window as any).closeEditModal();
      await this.loadData();
      alert("Informations modifiées avec succès !");
    } catch (error: any) {
      alert(error.message || "Erreur lors de la modification");
    }
  }

  private handleFilter(form: HTMLFormElement): void {
    const formData = new FormData(form);
    const type = formData.get("filter-type") as string;
    const dateDebut = formData.get("filter-date-debut") as string;
    const dateFin = formData.get("filter-date-fin") as string;
    const montantMin = formData.get("filter-montant-min") as string;
    const montantMax = formData.get("filter-montant-max") as string;

    this.filteredTransactions = this.transactions.filter((t) => {
      if (type && t.type !== type) return false;

      if (dateDebut && new Date(t.date) < new Date(dateDebut)) return false;
      if (dateFin && new Date(t.date) > new Date(dateFin)) return false;

      if (montantMin && t.montant < parseFloat(montantMin)) return false;
      if (montantMax && t.montant > parseFloat(montantMax)) return false;

      return true;
    });

    this.currentPage = 1;
    this.totalPages = Math.ceil(this.filteredTransactions.length / this.limit);
    this.displayTransactions();
    (window as any).closeFilterModal();
  }

  private handleExportCSV(): void {
    const headers = [
      "ID",
      "Date",
      "Type",
      "Montant",
      "Solde après",
      "Description",
      "Statut",
    ];
    const rows = this.filteredTransactions.map((t) => [
      t.idTransaction,
      this.formatDate(t.date),
      t.type === "DEPOT" ? "Dépôt" : "Retrait",
      t.montant,
      t.soldeApres,
      t.description || "",
      t.statut,
    ]);

    let csv = headers.join(",") + "\n";
    rows.forEach((row) => {
      csv += row.join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions_${this.compte?.numeroCompte}_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
