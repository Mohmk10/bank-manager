export interface CompteCardProps {
  titulaire: string;
  typeCompte: string;
  numeroCompte: string;
  solde: number;
}

export class CompteCard {
  private props: CompteCardProps;

  constructor(props: CompteCardProps) {
    this.props = props;
  }

  private formatMontant(montant: number): string {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(montant);
  }

  render(): string {
    return `
      <div class="flex items-center justify-between p-4">
        <div>
          <p class="font-bold text-gray-800">${this.props.titulaire}</p>
          <p class="text-sm text-gray-500">
            Compte ${this.props.typeCompte} - ${this.props.numeroCompte}
          </p>
        </div>
        <div class="badge badge-primary badge-lg px-4 py-3">
          ${this.formatMontant(this.props.solde)} FCFA
        </div>
      </div>
    `;
  }
}