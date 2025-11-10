import type { IPage } from './Page.interface';
import { TransactionService } from '../services/TransactionService';
import { CompteService, type Compte } from '../services/CompteService';
import { ClientService } from '../services/ClientService';

export class CompteTransactionPage implements IPage {
  private transactionService: TransactionService;
  private compteService: CompteService;
  private clientService: ClientService;
  private compte: Compte | null = null;
  private client: any = null;
  private compteId: string;

  constructor() {
    this.transactionService = new TransactionService();
    this.compteService = new CompteService();
    this.clientService = new ClientService();
    
    const pathParts = window.location.pathname.split('/');
    this.compteId = pathParts[2];
  }

  render(): string {
    return `
      <div class="min-h-screen bg-gray-50 p-8">
        <div class="max-w-6xl mx-auto">
          <div class="flex justify-between items-center mb-8">
            <h1 class="text-4xl font-bold text-gray-900">Nouvelle transaction</h1>
            <a href="/comptes" data-link class="btn btn-ghost gap-2">
              ← Retour au compte
            </a>
          </div>

          <div id="loading" class="flex justify-center py-12">
            <span class="loading loading-spinner loading-lg"></span>
          </div>

          <div id="content" class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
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
                    <span id="info-solde" class="font-bold text-green-600 text-lg"></span>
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
              </div>

              <div class="bg-white rounded-lg shadow-sm p-6">
                <h3 class="text-xl font-bold text-gray-900 mb-4">Règles de transaction</h3>
                
                <div id="regle-epargne-bloque" class="hidden alert alert-warning mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <h3 class="font-bold">Compte Épargne</h3>
                    <div class="text-xs">Les retraits sont bloqués jusqu'au <span id="date-deblocage-regle"></span>.</div>
                  </div>
                </div>

                <div id="regle-cheque" class="hidden alert alert-info mb-4">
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
                  <select name="type" id="type-select" class="select select-bordered w-full" required>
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
                  <a href="/comptes" data-link class="btn btn-lg flex-1">
                    Annuler
                  </a>
                  <button 
                    type="submit" 
                    class="btn btn-primary btn-lg flex-1"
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
    await this.loadCompte();
    this.setCurrentDate();
    this.attachEventListeners();
  }

  private async loadCompte(): Promise<void> {
    try {
      this.compte = await this.compteService.getCompteById(this.compteId);
      
      if (!this.compte) {
        alert('Compte introuvable');
        window.location.href = '/comptes';
        return;
      }

      this.client = await this.clientService.getClientById(this.compte.clientId);
      
      this.displayCompteInfo();
      
      document.getElementById('loading')?.classList.add('hidden');
      document.getElementById('content')?.classList.remove('hidden');
    } catch (error) {
      console.error('Error loading compte:', error);
      alert('Erreur lors du chargement du compte');
      window.location.href = '/comptes';
    }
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

  private displayCompteInfo(): void {
    if (!this.compte || !this.client) return;

    const nomComplet = `${this.client.prenom} ${this.client.nom}`;

    document.getElementById('info-numero')!.textContent = this.compte.numeroCompte;
    document.getElementById('info-titulaire')!.textContent = nomComplet;
    
    const typeSpan = document.getElementById('info-type')!;
    typeSpan.innerHTML = `
      <span class="badge ${this.compte.typeCompte === 'EPARGNE' ? 'bg-cyan-500' : 'bg-gray-500'} text-white">
        ${this.compte.typeCompte === 'EPARGNE' ? 'Épargne' : 'Chèque'}
      </span>
    `;

    document.getElementById('info-solde')!.textContent = `${this.formatMontant(this.compte.solde)} FCFA`;

    const statutSpan = document.getElementById('info-statut')!;
    statutSpan.innerHTML = `
      <span class="badge ${this.compte.isBloque ? 'bg-yellow-500' : 'bg-green-500'} text-white">
        ${this.compte.statutLabel}
      </span>
    `;

    const deblocageContainer = document.getElementById('info-deblocage-container')!;
    if (this.compte.isBloque && this.compte.dateDeblocage) {
      deblocageContainer.classList.remove('hidden');
      document.getElementById('info-deblocage')!.textContent = new Date(this.compte.dateDeblocage).toLocaleDateString('fr-FR');
    } else {
      deblocageContainer.classList.add('hidden');
    }

    const regleEpargneBloque = document.getElementById('regle-epargne-bloque')!;
    const regleCheque = document.getElementById('regle-cheque')!;

    if (this.compte.typeCompte === 'EPARGNE' && this.compte.isBloque) {
      regleEpargneBloque.classList.remove('hidden');
      document.getElementById('date-deblocage-regle')!.textContent = new Date(this.compte.dateDeblocage!).toLocaleDateString('fr-FR');
    } else {
      regleEpargneBloque.classList.add('hidden');
    }

    if (this.compte.typeCompte === 'CHEQUE') {
      regleCheque.classList.remove('hidden');
    } else {
      regleCheque.classList.add('hidden');
    }
  }

  private calculateFrais(): void {
    if (!this.compte || this.compte.typeCompte !== 'CHEQUE') {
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
    if (!this.compte) return;

    const formData = new FormData(form);

    try {
      const idTransaction = await this.transactionService.generateIdTransaction();

      const transactionData = {
        idTransaction,
        compteId: this.compte.id,
        numeroCompte: this.compte.numeroCompte,
        type: formData.get('type') as 'DEPOT' | 'RETRAIT',
        montant: parseFloat(formData.get('montant') as string),
        description: formData.get('description') as string || undefined,
        statut: 'COMPLETE' as const,
      };

      await this.transactionService.createTransaction(transactionData);
      alert('Transaction effectuée avec succès !');
      window.location.href = '/comptes';
    } catch (error: any) {
      alert(error.message || 'Erreur lors de la transaction');
    }
  }
}