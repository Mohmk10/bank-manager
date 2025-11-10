import type { IPage } from './Page.interface';
import { Navbar } from '../components/Navbar';
import { CompteService, type Compte } from '../services/CompteService';
import { ClientService } from '../services/ClientService';

export class ComptesPage implements IPage {
  private compteService: CompteService;
  private clientService: ClientService;
  private currentPage: number = 1;
  private limit: number = 5;
  private totalPages: number = 0;
  private currentSortBy: string = 'dateCreation';
  private currentSortOrder: 'asc' | 'desc' = 'desc';
  private currentTypeFilter: string = '';
  private currentSearch: string = '';
  private comptes: Compte[] = [];
  private clients: Map<string, any> = new Map();

  constructor() {
    this.compteService = new CompteService();
    this.clientService = new ClientService();
  }

  render(): string {
    const navbar = new Navbar({ activePage: 'comptes' });

    return `
      ${navbar.render()}
      
      <div class="min-h-screen bg-gray-50 p-8">
        <div class="max-w-7xl mx-auto">
          <div class="flex justify-between items-center mb-8">
            <h1 class="text-4xl font-bold text-gray-900">Liste des comptes</h1>
            <a href="/comptes/nouveau" data-link class="btn btn-primary gap-2">
                Nouveau compte
            </a>
          </div>

          <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="form-control relative">
                <input 
                  type="text" 
                  id="search-input"
                  placeholder="Rechercher un compte..." 
                  class="input input-bordered w-full pr-12"
                  value="${this.currentSearch}"
                />
                <button class="btn btn-ghost btn-sm absolute right-2 top-1/2 -translate-y-1/2">
                  🔍
                </button>
              </div>
              
              <div class="form-control">
                <select id="type-filter" class="select select-bordered w-full">
                  <option value="">Type de compte</option>
                  <option value="EPARGNE">Épargne</option>
                  <option value="CHEQUE">Chèque</option>
                </select>
              </div>
              
              <div class="form-control">
                <select id="sort-select" class="select select-bordered w-full">
                  <option value="">Trier par</option>
                  <option value="dateCreation-desc">Plus récent</option>
                  <option value="dateCreation-asc">Plus ancien</option>
                  <option value="solde-desc">Solde décroissant</option>
                  <option value="solde-asc">Solde croissant</option>
                  <option value="statut-asc">Actif d'abord</option>
                  <option value="statut-desc">Bloqué d'abord</option>
                </select>
              </div>
            </div>
          </div>

          <div id="loading" class="flex justify-center py-12">
            <span class="loading loading-spinner loading-lg"></span>
          </div>

          <div id="comptes-container" class="hidden bg-white rounded-lg shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="table w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="text-gray-700">N° Compte</th>
                    <th class="text-gray-700">Titulaire</th>
                    <th class="text-gray-700">Type</th>
                    <th class="text-gray-700">Solde</th>
                    <th class="text-gray-700">Date de création</th>
                    <th class="text-gray-700">Statut</th>
                    <th class="text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody id="comptes-list">
                </tbody>
              </table>
            </div>

            <div id="pagination-container" class="p-4 border-t border-gray-200 flex justify-center">
            </div>
          </div>

          <div id="empty-state" class="hidden text-center py-16 bg-white rounded-lg shadow-sm">
            <div class="text-6xl mb-4">📭</div>
            <p class="text-xl text-gray-600 mb-4">Aucun compte trouvé</p>
            <a href="/comptes/nouveau" data-link class="btn btn-primary">
              Créer le premier compte
            </a>
          </div>
        </div>
        <!-- Modal Modifier Client -->
        <dialog id="edit_compte_modal" class="modal">
          <div class="modal-box max-w-md">
            <h3 class="font-bold text-lg mb-4">Modifier les informations du titulaire</h3>
            <form id="edit-compte-form" class="space-y-4">
              <input type="hidden" id="edit-compte-id" />
              <input type="hidden" id="edit-client-id" />
              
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
                <textarea id="edit-adresse" name="adresse" class="textarea textarea-bordered h-24"></textarea>
              </div>
        
              <div class="modal-action">
                <button type="button" onclick="window.closeEditCompteModal()" class="btn">
                  Annuler
                </button>
                <button type="submit" class="btn btn-primary">
                  Enregistrer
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
    await this.loadClients();
    await this.loadComptes();
    this.attachEventListeners();
  }

  private async loadClients(): Promise<void> {
    try {
      const clients = await this.clientService.getAllClients();
      clients.forEach((client: { id: string; }) => {
        this.clients.set(client.id, client);
      });
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  }

  private async loadComptes(): Promise<void> {
    try {
      const result = await this.compteService.getComptesPaginated(
        this.currentPage,
        this.limit,
        this.currentSortBy,
        this.currentSortOrder,
        this.currentTypeFilter,
        this.currentSearch
      );

      this.comptes = result.data;
      this.totalPages = result.totalPages;

      this.displayComptes();
      this.displayPagination();
    } catch (error) {
      console.error('Error loading comptes:', error);
      alert('Erreur lors du chargement des comptes');
    }
  }

  private getTitulaireNom(clientId: string): string {
    const client = this.clients.get(clientId);
    if (client) {
      return `${client.prenom} ${client.nom}`;
    }
    return 'Inconnu';
  }

  private displayComptes(): void {
    const loading = document.getElementById('loading');
    const container = document.getElementById('comptes-container');
    const emptyState = document.getElementById('empty-state');
    const comptesList = document.getElementById('comptes-list');

    if (loading) loading.classList.add('hidden');

    if (this.comptes.length === 0) {
      if (container) container.classList.add('hidden');
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (container) container.classList.remove('hidden');
    if (emptyState) emptyState.classList.add('hidden');

    if (comptesList) {
      comptesList.innerHTML = this.comptes
        .map(
          (compte) => `
          <tr class="hover:bg-gray-50">
            <td class="font-mono font-bold">${compte.numeroCompte}</td>
            <td class="font-semibold">${this.getTitulaireNom(compte.clientId)}</td>
            <td>
              <span class="badge-lg ${
                compte.typeCompte === 'EPARGNE' ? 'bg-cyan-500 text-white rounded-md' : 'bg-gray-500 text-white rounded-md'
              }">
                ${compte.typeCompte === 'EPARGNE' ? 'Épargne' : 'Chèque'}
              </span>
            </td>
            <td class="font-bold">${this.formatMontant(compte.solde)} FCFA</td>
            <td class="text-sm">${this.formatDate(compte.dateCreation)}</td>
            <td>
              <span class="badge-lg ${
                compte.isBloque ? 'bg-yellow-500 text-white rounded-md' : 'bg-green-500 text-white rounded-md'
              }">
                ${compte.statutLabel}
              </span>
            </td>
            <td>
              <div class="flex gap-2">
                <button 
                  onclick="window.viewCompte('${compte.id}')" 
                  class="btn btn-sm bg-blue-600 text-white hover:bg-blue-700"
                  title="Voir les détails"
                >
                  👁️
                </button>
                <button 
                  onclick="window.editCompte('${compte.id}')" 
                  class="btn btn-sm bg-yellow-500 text-white hover:bg-yellow-600"
                  title="Modifier"
                >
                  ✏️
                </button>
                <button 
                  onclick="window.deleteCompte('${compte.id}')" 
                  class="btn btn-sm bg-red-600 text-white hover:bg-red-700"
                  title="Supprimer"
                >
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        `
        )
        .join('');
    }
  }

  private displayPagination(): void {
    const container = document.getElementById('pagination-container');
    if (!container) return;

    if (this.totalPages <= 1) {
      container.classList.add('hidden');
      return;
    }

    container.classList.remove('hidden');

    const buttons = [];

    buttons.push(`
      <button 
        onclick="window.goToPage(${this.currentPage - 1})"
        class="btn btn-sm ${this.currentPage === 1 ? 'btn-disabled' : ''} mx-2"
        ${this.currentPage === 1 ? 'disabled' : ''}
      >
        Précédent
      </button>
    `);

    for (let i = 1; i <= this.totalPages; i++) {
      buttons.push(`
        <button 
          onclick="window.goToPage(${i})"
          class="btn btn-sm ${i === this.currentPage ? 'btn-primary' : ''} mx-2"
        >
          ${i}
        </button>
      `);
    }

    buttons.push(`
      <button 
        onclick="window.goToPage(${this.currentPage + 1})"
        class="btn btn-sm ${this.currentPage === this.totalPages ? 'btn-disabled' : ''}"
        ${this.currentPage === this.totalPages ? 'disabled' : ''}
      >
        Suivant
      </button>
    `);

    container.innerHTML = `<div class="join">${buttons.join('')}</div>`;
  }

  private formatMontant(montant: number): string {
    return new Intl.NumberFormat('fr-FR').format(montant);
  }

  private formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }

  private attachEventListeners(): void {
    (window as any).goToPage = async (page: number) => {
      this.currentPage = page;
      await this.loadComptes();
    };

    (window as any).viewCompte = (id: string) => {
      window.location.href = `/comptes/${id}`;
    };

    (window as any).editCompte = async (id: string) => {
      const compte = this.comptes.find((c) => c.id === id);
      if (!compte) return;
          
      const client = this.clients.get(compte.clientId);
      if (!client) return;
          
      const editIdInput = document.getElementById('edit-compte-id') as HTMLInputElement;
      const editClientIdInput = document.getElementById('edit-client-id') as HTMLInputElement;
      const editPrenomInput = document.getElementById('edit-prenom') as HTMLInputElement;
      const editNomInput = document.getElementById('edit-nom') as HTMLInputElement;
      const editEmailInput = document.getElementById('edit-email') as HTMLInputElement;
      const editTelephoneInput = document.getElementById('edit-telephone') as HTMLInputElement;
      const editAdresseTextarea = document.getElementById('edit-adresse') as HTMLTextAreaElement;
          
      if (editIdInput) editIdInput.value = compte.id;
      if (editClientIdInput) editClientIdInput.value = client.id;
      if (editPrenomInput) editPrenomInput.value = client.prenom;
      if (editNomInput) editNomInput.value = client.nom;
      if (editEmailInput) editEmailInput.value = client.email;
      if (editTelephoneInput) editTelephoneInput.value = client.telephone;
      if (editAdresseTextarea) editAdresseTextarea.value = client.adresse || '';
          
      (window as any).openEditCompteModal();
    };

    (window as any).deleteCompte = async (id: string) => {
      if (
        confirm(
          'Êtes-vous sûr de vouloir supprimer ce compte ? Cette action est irréversible.'
        )
      ) {
        await this.handleDeleteCompte(id);
      }
    };

    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    if (searchInput) {
      searchInput.addEventListener('input', async (e) => {
        this.currentSearch = (e.target as HTMLInputElement).value;
        this.currentPage = 1;
        await this.loadComptes();
      });
    }

    const typeFilter = document.getElementById('type-filter') as HTMLSelectElement;
    if (typeFilter) {
      typeFilter.addEventListener('change', async (e) => {
        this.currentTypeFilter = (e.target as HTMLSelectElement).value;
        this.currentPage = 1;
        await this.loadComptes();
      });
    }

    const sortSelect = document.getElementById('sort-select') as HTMLSelectElement;
    if (sortSelect) {
      sortSelect.addEventListener('change', async (e) => {
        const value = (e.target as HTMLSelectElement).value;
        if (value) {
          const [sortBy, sortOrder] = value.split('-');
          this.currentSortBy = sortBy;
          this.currentSortOrder = sortOrder as 'asc' | 'desc';
        } else {
          this.currentSortBy = 'dateCreation';
          this.currentSortOrder = 'desc';
        }
        this.currentPage = 1;
        await this.loadComptes();
      });
    }

    (window as any).openEditCompteModal = () => {
      const modal = document.getElementById('edit_compte_modal') as HTMLDialogElement;
      modal?.showModal();
    };

    (window as any).closeEditCompteModal = () => {
      const modal = document.getElementById('edit_compte_modal') as HTMLDialogElement;
      modal?.close();
    };

    const editCompteForm = document.getElementById('edit-compte-form') as HTMLFormElement;
    if (editCompteForm) {
      editCompteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleEditClient(editCompteForm);
      });
    }
    
  }

  private async handleDeleteCompte(id: string): Promise<void> {
    try {
      await this.compteService.deleteCompte(id);
      await this.loadComptes();
      alert('Compte supprimé avec succès !');
    } catch (error: any) {
      alert(error.message || 'Erreur lors de la suppression');
    }
  }

  private async handleEditClient(form: HTMLFormElement): Promise<void> {
  const formData = new FormData(form);
  const clientId = (document.getElementById('edit-client-id') as HTMLInputElement).value;
  
  const updateData = {
    prenom: formData.get('prenom') as string,
    nom: formData.get('nom') as string,
    email: formData.get('email') as string,
    telephone: formData.get('telephone') as string,
    adresse: formData.get('adresse') as string || undefined,
  };

  try {
    await this.clientService.updateClient(clientId, updateData);
    (window as any).closeEditCompteModal();
    await this.loadClients();
    await this.loadComptes();
    alert('Informations modifiées avec succès !');
  } catch (error: any) {
    alert(error.message || 'Erreur lors de la modification');
  }
}
}