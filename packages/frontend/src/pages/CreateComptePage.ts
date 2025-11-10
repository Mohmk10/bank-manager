import type { IPage } from './Page.interface';
import { CompteService } from '../services/CompteService';

export class CreateComptePage implements IPage {
  private compteService: CompteService;
  private numeroGenere: string = '';

  constructor() {
    this.compteService = new CompteService();
  }

  render(): string {
    return `
      <div class="min-h-screen bg-gray-50 p-8">
        <div class="max-w-6xl mx-auto">
          <div class="flex justify-between items-center mb-8">
            <h1 class="text-4xl font-bold text-gray-900">Créer un nouveau compte</h1>
            <a href="/comptes" data-link class="btn btn-ghost gap-2">
              ← Retour à la liste
            </a>
          </div>

          <form id="create-compte-form" class="bg-white rounded-lg shadow-sm p-8">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Informations personnelles</h2>
                
                <div class="space-y-4">
                  <div class="form-control">
                    <label class="label">
                      <span class="label-text font-semibold">Prénom</span>
                    </label>
                    <input 
                      type="text" 
                      name="prenom" 
                      class="input input-bordered w-full" 
                      required 
                    />
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text font-semibold">Nom</span>
                    </label>
                    <input 
                      type="text" 
                      name="nom" 
                      class="input input-bordered w-full" 
                      required 
                    />
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text font-semibold">Email</span>
                    </label>
                    <input 
                      type="email" 
                      name="email" 
                      class="input input-bordered w-full" 
                      required 
                    />
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text font-semibold">Téléphone</span>
                    </label>
                    <input 
                      type="tel" 
                      name="telephone" 
                      placeholder="+221 XX XXX XX XX"
                      class="input input-bordered w-full" 
                      required 
                    />
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text font-semibold">Adresse</span>
                    </label>
                    <textarea 
                      name="adresse" 
                      class="textarea textarea-bordered w-full h-24"
                      placeholder="Adresse complète (optionnel)"
                    ></textarea>
                  </div>
                </div>
              </div>

              <div>
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Informations du compte</h2>
                
                <div class="space-y-4">
                  <div class="form-control">
                    <label class="label">
                      <span class="label-text font-semibold">Type de compte</span>
                    </label>
                    <select 
                      name="typeCompte" 
                      id="type-compte-select"
                      class="select select-bordered w-full select-primary" 
                      required
                    >
                      <option value="" disabled selected>Sélectionner un type de compte</option>
                      <option value="EPARGNE">Épargne</option>
                      <option value="CHEQUE">Chèque</option>
                    </select>
                  </div>

                  <div id="jours-bloquage-container" class="form-control hidden">
                    <label class="label">
                      <span class="label-text font-semibold">Nombre de jours de blocage</span>
                    </label>
                    <input 
                      type="number" 
                      name="joursBloquage" 
                      placeholder="Ex: 30"
                      class="input input-bordered w-full" 
                      min="1"
                      max="365"
                    />
                    <label class="label">
                      <span class="label-text-alt text-gray-500">Entre 1 et 365 jours (optionnel pour compte Épargne)</span>
                    </label>
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text font-semibold">Solde initial (FCFA)</span>
                    </label>
                    <input 
                      type="number" 
                      name="solde" 
                      placeholder="0"
                      class="input input-bordered w-full" 
                      min="0"
                      step="1"
                    />
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text font-semibold">Numéro de compte</span>
                    </label>
                    <div class="flex gap-2">
                      <input 
                        type="text" 
                        id="numero-compte-input"
                        name="numeroCompte" 
                        placeholder="C00"
                        class="input input-bordered w-full" 
                        value="${this.numeroGenere}"
                        readonly
                        required 
                      />
                      <button 
                        type="button" 
                        id="generate-numero-btn"
                        class="btn btn-outline btn-primary"
                      >
                        🔄 Générer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-4 mt-8 pt-8 border-t">
              <a href="/comptes" data-link class="btn btn-lg">
                Annuler
              </a>
              <button 
                type="submit" 
                class="btn btn-primary btn-lg"
              >
                Créer le compte
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  afterRender(): void {
    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    const typeSelect = document.getElementById('type-compte-select') as HTMLSelectElement;
    if (typeSelect) {
      typeSelect.addEventListener('change', () => {
        this.toggleJoursBloquageField();
      });
    }

    const generateBtn = document.getElementById('generate-numero-btn');
    if (generateBtn) {
      generateBtn.addEventListener('click', async () => {
        await this.handleGenerateNumero();
      });
    }

    const form = document.getElementById('create-compte-form') as HTMLFormElement;
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleSubmit(form);
      });
    }
  }

  private toggleJoursBloquageField(): void {
    const typeSelect = document.getElementById('type-compte-select') as HTMLSelectElement;
    const joursContainer = document.getElementById('jours-bloquage-container');

    if (typeSelect?.value === 'EPARGNE') {
      joursContainer?.classList.remove('hidden');
    } else {
      joursContainer?.classList.add('hidden');
    }
  }

  private async handleGenerateNumero(): Promise<void> {
    try {
      const numero = await this.compteService.generateNumeroCompte();
      this.numeroGenere = numero;
      
      const input = document.getElementById('numero-compte-input') as HTMLInputElement;
      if (input) {
        input.value = numero;
      }
    } catch (error: any) {
      alert(error.message || 'Erreur lors de la génération du numéro');
    }
  }

  private async handleSubmit(form: HTMLFormElement): Promise<void> {
    const formData = new FormData(form);

    const numeroCompte = formData.get('numeroCompte') as string;
    if (!numeroCompte) {
      alert('Veuillez générer un numéro de compte');
      return;
    }

    const clientData = {
      prenom: formData.get('prenom') as string,
      nom: formData.get('nom') as string,
      email: formData.get('email') as string,
      telephone: formData.get('telephone') as string,
      adresse: formData.get('adresse') as string || undefined,
    };

    const compteData: any = {
      typeCompte: formData.get('typeCompte') as 'EPARGNE' | 'CHEQUE',
      solde: formData.get('solde') ? parseFloat(formData.get('solde') as string) : undefined,
    };

    if (compteData.typeCompte === 'EPARGNE' && formData.get('joursBloquage')) {
      compteData.joursBloquage = parseInt(formData.get('joursBloquage') as string);
    }

    try {
      await this.compteService.createCompteWithClient(clientData, compteData, numeroCompte);
      alert('Compte créé avec succès !');
      window.location.href = '/comptes';
    } catch (error: any) {
      alert(error.message || 'Erreur lors de la création du compte');
    }
  }
}