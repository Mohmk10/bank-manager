import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ComptesPage } from './pages/ComptesPage';
import { CreateComptePage } from './pages/CreateComptePage';
import { CompteDetailsPage } from './pages/CompteDetailsPage';
import { CreateTransactionPage } from './pages/CreateTransactionPage';
import { CompteTransactionPage } from './pages/CompteTransactionPage';
import { TransactionsPage } from './pages/TransactionsPage';
import type { IPage } from './pages/Page.interface';
import { AuthService } from './services/AuthService';

type PageConstructor = new () => IPage;

export class Router {
  private routes: Map<string, PageConstructor>;
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
    this.routes = new Map<string, PageConstructor>([
      ['/login', LoginPage],
      ['/', DashboardPage],
      ['/comptes', ComptesPage],
      ['/comptes/nouveau', CreateComptePage],
      ['/transactions', TransactionsPage],
      ['/transactions/nouvelle', CreateTransactionPage],
    ]);
  }

  init(): void {
    document.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.matches('[data-link]')) {
        e.preventDefault();
        const href = target.getAttribute('href');
        if (href) {
          this.navigateTo(href);
        }
      }
    });

    this.handleRoute();
  }

  navigateTo(path: string): void {
    history.pushState(null, '', path);
    this.handleRoute();
  }

  handleRoute(): void {
    const path = window.location.pathname;

    const isAuthenticated = this.authService.isAuthenticated();

    if (!isAuthenticated && path !== '/login') {
      history.replaceState(null, '', '/login');
      this.renderPage(LoginPage);
      return;
    }

    if (isAuthenticated && path === '/login') {
      history.replaceState(null, '', '/');
      this.renderPage(DashboardPage);
      return;
    }

    // IMPORTANT: Vérifier les routes spécifiques AVANT les routes dynamiques
    if (path === '/comptes/nouveau') {
      this.renderPage(CreateComptePage);
      return;
    }

    if (path === '/transactions/nouvelle') {
      this.renderPage(CreateTransactionPage);
      return;
    }

    if (path.match(/^\/comptes\/[a-zA-Z0-9-]+\/transaction$/)) {
      this.renderPage(CompteTransactionPage);
      return;
    }

    if (path.match(/^\/comptes\/[a-zA-Z0-9-]+$/)) {
      this.renderPage(CompteDetailsPage);
      return;
    }

    const PageClass = this.routes.get(path) || DashboardPage;
    this.renderPage(PageClass);
  }

  private renderPage(PageClass: PageConstructor): void {
    const root = document.getElementById('root');
    if (root) {
      const page: IPage = new PageClass();
      root.innerHTML = page.render();

      if (page.afterRender) {
        page.afterRender();
      }
    }
  }
}