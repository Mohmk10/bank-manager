import './style.css';

// Import du module App
import { App } from './app';

// Initialiser l'application
document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div id="root"></div>
`;

// Démarrer l'app
new App();