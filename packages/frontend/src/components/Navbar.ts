export interface NavbarProps {
  activePage: 'dashboard' | 'comptes';
}

export class Navbar {
  private props: NavbarProps;

  constructor(props: NavbarProps) {
    this.props = props;
  }

  render(): string {
    const isDashboard = this.props.activePage === 'dashboard';
    const isComptes = this.props.activePage === 'comptes';

    return `
      <div class="navbar bg-primary text-white shadow-lg">
        <div class="flex-1">
          <a href="/" data-link class="btn btn-ghost text-xl gap-2">
            🏦 <span class="font-bold">BankManager</span>
          </a>
        </div>
        <div class="flex-none">
          <ul class="menu menu-horizontal px-1 gap-2">
            <li>
              <a 
                href="/" 
                data-link 
                class="${isDashboard ? 'active font-bold bg-primary-focus' : ''}"
              >
                Tableau de bord
              </a>
            </li>
            <li>
              <a 
                href="/comptes" 
                data-link 
                class="${isComptes ? 'active font-bold bg-primary-focus' : ''}"
              >
                Comptes
              </a>
            </li>
          </ul>
          <div class="dropdown dropdown-end ml-4">
            <label tabindex="0" class="btn btn-ghost btn-circle avatar placeholder">
              <div class="bg-primary-focus text-white rounded-full w-10">
                <span>👤</span>
              </div>
            </label>
            <ul tabindex="0" class="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52 text-gray-800">
              <li class="menu-title">
                <span class="text-primary font-bold">Admin</span>
              </li>
              <li><a onclick="window.handleLogout()">🚪 Quitter</a></li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }
}