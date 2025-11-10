import type { IPage } from './Page.interface';
import { TransactionService } from '../services/TransactionService';
import { CompteService, type Compte } from '../services/CompteService';
import { ClientService } from '../services/ClientService';

export class CreateTransactionPage implements IPage {
  private transactionService: TransactionService;
  private compteService: CompteService;
  private clientService: ClientService;
  private comptes: Compte[] = [];
  private clients: Map<string, any> = new Map();
  private selectedCompte: Compte | null = null;

  constructor() {
    this.transactionService = new TransactionService();
    this.compteService = new CompteService();
    this.clientService = new ClientService();
  }

  render(): string {
    return `
      <div class="min-h-screen bg-gray-50 p-8">
        <div class="max-w-6xl mx-auto">
          <div class="flex justify-between items-center mb-8">
            <h1 class="text-4xl font-bold text-gray-900">Nouvelle transaction</h1>
            <a href="/" data-link class="btn btn-ghost gap-2">
              ← Retour au tableau de bord
            </a>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div class="bg-white rounded-lg shadow-sm p-6">
              <h2 class="text-2xl font-bold text-gray-900 mb-6">Informations du compte</h2>
              
              <div class="form-control mb-4">
                <label class="label">
                  <span class="label-text font-semibold">Sélectionner un compte</span>
                </label>
                <select id="compte-select" class="select select-bordered w-full">
                  <option value="">Choisir un compte...</option>
                </select>
              </div>

              <div id="compte-info" class="hidden space-y-3 mt-6">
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
                  <span id="info-solde" class="font-bold text-green-600 text-lg"></span>
                </div>
                <div id="info-statut-container" class="flex justify-between items-center">
                  <span class="text-gray-600">Statut:</span>
                  <span id="info-statut"></span>
                </div>
                <div id="info-deblocage-container" class="flex justify-between items-center">
                  <span class="text-gray-600">Date de déblocage:</span>
                  <span id="info-deblocage" class="font-semibold"></span>
                </div>
              </div>

              <div id="regles-container" class="hidden mt-6 space-y-4">
                <h3 class="font-bold text-gray-900">Règles de transaction</h3>
                
                <div id="regle-epargne-bloque" class="hidden alert alert-warning">
                  <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <h3 class="font-bold">Compte Épargne</h3>
                    <div class="text-xs">Les retraits sont bloqués jusqu'au <span id="date-deblocage-regle"></span>.</div>
                  </div>
                </div>

                <div id="regle-cheque" class="hidden alert alert-info">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <div>
                    <h3 class="font-bold">Compte Chèque</h3>
                    <div class="text-xs">Frais de transaction de 0.8% sur chaque opération.</div>
                  </div>
                </div>

                <p class="text-sm text-gray-500">Les comptes épargne ont une période de blocage durant laquelle les retraits ne sont pas autorisés.</p>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <h2 class="text-2xl font-bold text-gray-900 mb-6">Détails de la transaction</h2>

              <form id="transaction-form" class="space-y-4">
                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-semibold">Type de transaction</span>
                  </label>
                  <select name="type" id="type-select" class="select select-bordered w-full" required disabled>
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
                    id="montant-input"
                    placeholder="Entrez le montant" 
                    class="input input-bordered w-full" 
                    min="1000"
                    step="1"
                    required
                    disabled
                  />
                  <label class="label">
                    <span class="label-text-alt text-gray-500">Montant minimum: 1 000 FCFA</span>
                  </label>
                </div>

                <div id="frais-info" class="hidden bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div class="flex justify-between items-center mb-2">
                    <span class="text-sm font-semibold text-gray-700">Montant saisi:</span>
                    <span id="montant-saisi" class="font-bold">0 FCFA</span>
                  </div>
                  <div class="flex justify-between items-center mb-2">
                    <span class="text-sm font-semibold text-gray-700">Frais (0.8%):</span>
                    <span id="montant-frais" class="font-bold text-orange-600">0 FCFA</span>
                  </div>
                  <div class="border-t border-blue-300 pt-2 mt-2">
                    <div class="flex justify-between items-center">
                      <span class="text-sm font-bold text-gray-900">Montant final:</span>
                      <span id="montant-final" class="font-bold text-lg text-primary">0 FCFA</span>
                    </div>
                  </div>
                </div>

                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-semibold">Description</span>
                  </label>
                  <textarea 
                    name="description"
                    placeholder="Description de la transaction (optionnel)" 
                    class="textarea textarea-bordered h-24"
                    disabled
                  ></textarea>
                </div>

                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-semibold">Date de la transaction</span>
                  </label>
                  <input 
                    type="text" 
                    id="date-transaction"
                    class="input input-bordered w-full" 
                    readonly
                  />
                </div>

                <div class="flex gap-4 pt-4">
                  <a href="/" data-link class="btn btn-lg flex-1">
                    Annuler
                  </a>
                  <button 
                    type="submit" 
                    id="submit-btn"
                    class="btn btn-primary btn-lg flex-1"
                    disabled
                  >
                    Effectuer la transaction
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  async afterRender(): Promise<void> {
    await this.loadClients();
    await this.loadComptes();
    this.setCurrentDate();
    this.attachEventListeners();
  }

  private async loadClients(): Promise<void> {
    try {
      const clients = await this.clientService.getAllClients();
      clients.forEach((client) => {
        this.clients.set(client.id, client);
      });
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  }

  private async loadComptes(): Promise<void> {
    try {
      this.comptes = await this.compteService.getAllComptes();
      this.populateCompteSelect();
    } catch (error) {
      console.error('Error loading comptes:', error);
      alert('Erreur lors du chargement des comptes');
    }
  }

  private populateCompteSelect(): void {
    const select = document.getElementById('compte-select') as HTMLSelectElement;
    if (!select) return;

    const options = this.comptes.map((compte) => {
      const client = this.clients.get(compte.clientId);
      const nomComplet = client ? `${client.prenom} ${client.nom}` : 'Inconnu';
      return `
        <option value="${compte.id}">
          ${compte.numeroCompte} - ${nomComplet} (${this.formatMontant(compte.solde)} FCFA)
        </option>
      `;
    });

    select.innerHTML = '<option value="">Choisir un compte...</option>' + options.join('');
  }

  private setCurrentDate(): void {
    const dateInput = document.getElementById('date-transaction') as HTMLInputElement;
    if (dateInput) {
      const today = new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
      dateInput.value = today;
    }
  }

  private displayCompteInfo(compte: Compte): void {
    const compteInfo = document.getElementById('compte-info');
    const reglesContainer = document.getElementById('regles-container');
    
    if (!compteInfo || !reglesContainer) return;

    const client = this.clients.get(compte.clientId);
    const nomComplet = client ? `${client.prenom} ${client.nom}` : 'Inconnu';

    document.getElementById('info-numero')!.textContent = compte.numeroCompte;
    document.getElementById('info-titulaire')!.textContent = nomComplet;
    
    const typeSpan = document.getElementById('info-type')!;
    typeSpan.innerHTML = `
      <span class="badge ${compte.typeCompte === 'EPARGNE' ? 'bg-cyan-500' : 'bg-gray-500'} text-white">
        ${compte.typeCompte === 'EPARGNE' ? 'Épargne' : 'Chèque'}
      </span>
    `;

    document.getElementById('info-solde')!.textContent = `${this.formatMontant(compte.solde)} FCFA`;

    const statutSpan = document.getElementById('info-statut')!;
    statutSpan.innerHTML = `
      <span class="badge ${compte.isBloque ? 'bg-yellow-500' : 'bg-green-500'} text-white">
        ${compte.statutLabel}
      </span>
    `;

    const deblocageContainer = document.getElementById('info-deblocage-container')!;
    if (compte.isBloque && compte.dateDeblocage) {
      deblocageContainer.classList.remove('hidden');
      document.getElementById('info-deblocage')!.textContent = new Date(compte.dateDeblocage).toLocaleDateString('fr-FR');
    } else {
      deblocageContainer.classList.add('hidden');
    }

    compteInfo.classList.remove('hidden');
    reglesContainer.classList.remove('hidden');

    const regleEpargneBloque = document.getElementById('regle-epargne-bloque')!;
    const regleCheque = document.getElementById('regle-cheque')!;

    if (compte.typeCompte === 'EPARGNE' && compte.isBloque) {
      regleEpargneBloque.classList.remove('hidden');
      document.getElementById('date-deblocage-regle')!.textContent = new Date(compte.dateDeblocage!).toLocaleDateString('fr-FR');
    } else {
      regleEpargneBloque.classList.add('hidden');
    }

    if (compte.typeCompte === 'CHEQUE') {
      regleCheque.classList.remove('hidden');
    } else {
      regleCheque.classList.add('hidden');
    }

    const typeSelect = document.getElementById('type-select') as HTMLSelectElement;
    const montantInput = document.getElementById('montant-input') as HTMLInputElement;
    const descriptionTextarea = document.querySelector('textarea[name="description"]') as HTMLTextAreaElement;
    const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;

    typeSelect.disabled = false;
    montantInput.disabled = false;
    descriptionTextarea.disabled = false;
    submitBtn.disabled = false;
  }

  private calculateFrais(): void {
    if (!this.selectedCompte || this.selectedCompte.typeCompte !== 'CHEQUE') {
      document.getElementById('frais-info')?.classList.add('hidden');
      return;
    }

    const montantInput = document.getElementById('montant-input') as HTMLInputElement;
    const typeSelect = document.getElementById('type-select') as HTMLSelectElement;
    const montant = parseFloat(montantInput.value) || 0;
    const type = typeSelect.value;

    if (montant === 0 || !type) {
      document.getElementById('frais-info')?.classList.add('hidden');
      return;
    }

    const frais = montant * 0.008;
    const montantFinal = type === 'DEPOT' ? montant - frais : montant + frais;

    document.getElementById('frais-info')?.classList.remove('hidden');
    document.getElementById('montant-saisi')!.textContent = `${this.formatMontant(montant)} FCFA`;
    document.getElementById('montant-frais')!.textContent = `${this.formatMontant(frais)} FCFA`;
    document.getElementById('montant-final')!.textContent = `${this.formatMontant(montantFinal)} FCFA`;
  }

  private formatMontant(montant: number): string {
    return new Intl.NumberFormat('fr-FR').format(montant);
  }

  private attachEventListeners(): void {
    const compteSelect = document.getElementById('compte-select') as HTMLSelectElement;
    if (compteSelect) {
      compteSelect.addEventListener('change', (e) => {
        const compteId = (e.target as HTMLSelectElement).value;
        if (compteId) {
          this.selectedCompte = this.comptes.find((c) => c.id === compteId) || null;
          if (this.selectedCompte) {
            this.displayCompteInfo(this.selectedCompte);
          }
        }
      });
    }

    const typeSelect = document.getElementById('type-select') as HTMLSelectElement;
    const montantInput = document.getElementById('montant-input') as HTMLInputElement;

    if (typeSelect) {
      typeSelect.addEventListener('change', () => this.calculateFrais());
    }

    if (montantInput) {
      montantInput.addEventListener('input', () => this.calculateFrais());
    }

    const form = document.getElementById('transaction-form') as HTMLFormElement;
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleSubmit(form);
      });
    }
  }

  private async handleSubmit(form: HTMLFormElement): Promise<void> {
    if (!this.selectedCompte) {
      alert('Veuillez sélectionner un compte');
      return;
    }

    const formData = new FormData(form);

    try {
      const idTransaction = await this.transactionService.generateIdTransaction();

      const transactionData = {
        idTransaction,
        compteId: this.selectedCompte.id,
        numeroCompte: this.selectedCompte.numeroCompte,
        type: formData.get('type') as 'DEPOT' | 'RETRAIT',
        montant: parseFloat(formData.get('montant') as string),
        description: formData.get('description') as string || undefined,
        statut: 'COMPLETE' as const,
      };

      await this.transactionService.createTransaction(transactionData);
      alert('Transaction effectuée avec succès !');
      window.location.href = '/transactions';
    } catch (error: any) {
      alert(error.message || 'Erreur lors de la transaction');
    }
  }
}