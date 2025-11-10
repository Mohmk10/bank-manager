import { Router } from './router';

export class App {
  private router: Router;

  constructor() {
    this.router = new Router();
    this.init();
  }

  private init(): void {
    // Initialiser le router
    this.router.init();

    // Gérer la navigation
    window.addEventListener('popstate', () => {
      this.router.handleRoute();
    });
  }
}