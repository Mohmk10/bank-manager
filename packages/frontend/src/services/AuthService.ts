import { ApiClient } from './api';

export interface LoginCredentials {
  identifiant: string;
  motDePasse: string;
}

export interface AuthUser {
  identifiant: string;
  role: string;
}

export class AuthService {
  private api: ApiClient;
  private readonly SESSION_KEY = 'bank_manager_session';

  constructor() {
    this.api = new ApiClient();
  }

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    const response = await this.api.post<{ message: string; user: AuthUser }>(
      '/auth/login',
      credentials
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erreur de connexion');
    }

    // Stocker la session
    sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(response.data.user));

    return response.data.user;
  }

  logout(): void {
    sessionStorage.removeItem(this.SESSION_KEY);
    window.location.href = '/login';
  }

  isAuthenticated(): boolean {
    return sessionStorage.getItem(this.SESSION_KEY) !== null;
  }

  getCurrentUser(): AuthUser | null {
    const data = sessionStorage.getItem(this.SESSION_KEY);
    return data ? JSON.parse(data) : null;
  }
}