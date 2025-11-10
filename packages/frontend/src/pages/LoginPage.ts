import type { IPage } from './Page.interface';
import { AuthService } from '../services/AuthService';

export class LoginPage implements IPage {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  render(): string {
    return `
      <div class="min-h-screen bg-base-200 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <!-- Logo et titre -->
          <div class="text-center mb-8">
            <div class="inline-block bg-primary p-4 rounded-full mb-4">
              <svg class="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18c-3.31 0-6-2.69-6-6V9h12v5c0 3.31-2.69 6-6 6z"/>
                <path d="M7 11h10v2H7zm0 4h10v2H7z"/>
              </svg>
            </div>
            <h1 class="text-4xl font-bold text-gray-800 mb-2">BankManager</h1>
            <p class="text-gray-500">Système de Gestion de Comptes</p>
          </div>

          <!-- Titre Connexion -->
          <h2 class="text-3xl font-bold text-gray-800 text-center mb-8">Connexion</h2>

          <!-- Formulaire -->
          <form id="login-form" class="space-y-6">
            <!-- Identifiant -->
            <div class="form-control">
              <label class="label">
                <span class="label-text font-semibold text-gray-700">Identifiant</span>
              </label>
              <input 
                type="text" 
                name="identifiant" 
                placeholder="Entrez votre identifiant" 
                class="input input-bordered w-full"
                required 
              />
            </div>

            <!-- Mot de passe -->
            <div class="form-control">
              <label class="label">
                <span class="label-text font-semibold text-gray-700">Mot de passe</span>
              </label>
              <input 
                type="password" 
                name="motDePasse" 
                placeholder="Entrez votre mot de passe" 
                class="input input-bordered w-full"
                required 
              />
            </div>

            <!-- Mot de passe oublié -->
            <div class="text-right">
              <a href="#" onclick="window.showForgotPassword(); return false;" class="text-primary text-sm hover:underline">
                Mot de passe oublié?
              </a>
            </div>

            <!-- Message d'erreur -->
            <div id="error-message" class="hidden">
              <div class="alert alert-error">
                <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span id="error-text"></span>
              </div>
            </div>

            <!-- Bouton connexion -->
            <button type="submit" class="btn btn-primary w-full text-lg">
              Se connecter
            </button>
          </form>
        </div>

        <!-- Modal Mot de passe oublié -->
        <dialog id="forgot_password_modal" class="modal">
          <div class="modal-box">
            <h3 class="font-bold text-lg mb-4">Mot de passe oublié</h3>
            <p class="py-4">
              Veuillez contacter l'administrateur système pour réinitialiser votre mot de passe.
            </p>
            <div class="modal-action">
              <form method="dialog">
                <button class="btn">Fermer</button>
              </form>
            </div>
          </div>
          <form method="dialog" class="modal-backdrop">
            <button>close</button>
          </form>
        </dialog>
      </div>
    `;
  }

  afterRender(): void {
    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    const form = document.getElementById('login-form') as HTMLFormElement;
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleLogin(form);
      });
    }

    // Fonction globale pour le modal
    (window as any).showForgotPassword = () => {
      const modal = document.getElementById('forgot_password_modal') as HTMLDialogElement;
      modal?.showModal();
    };
  }

  private async handleLogin(form: HTMLFormElement): Promise<void> {
    const formData = new FormData(form);
    const credentials = {
      identifiant: formData.get('identifiant') as string,
      motDePasse: formData.get('motDePasse') as string,
    };

    const errorDiv = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');

    try {
      await this.authService.login(credentials);
      // Redirection vers le dashboard
      window.location.href = '/';
    } catch (error: any) {
      if (errorDiv && errorText) {
        errorText.textContent = error.message || 'Erreur de connexion';
        errorDiv.classList.remove('hidden');
      }
    }
  }
}