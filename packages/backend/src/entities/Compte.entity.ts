export enum TypeCompte {
  EPARGNE = 'EPARGNE',
  CHEQUE = 'CHEQUE',
}

export enum StatutCompte {
  ACTIF = 'ACTIF',
  BLOQUE = 'BLOQUE',
}

export class CompteEntity {
  constructor(
    public readonly id: string,
    public readonly numeroCompte: string,
    public readonly clientId: string,
    public readonly typeCompte: TypeCompte,
    public readonly solde: number,
    public readonly joursBloquage: number | null,
    public readonly dateDeblocage: Date | null,
    public readonly deletedAt: Date | null,
    public readonly dateCreation: Date,
    public readonly dateModification: Date
  ) {}

  public static fromPrisma(data: any): CompteEntity {
    return new CompteEntity(
      data.id,
      data.numeroCompte,
      data.clientId,
      data.typeCompte as TypeCompte,
      data.solde,
      data.joursBloquage,
      data.dateDeblocage,
      data.deletedAt,
      data.dateCreation,
      data.dateModification
    );
  }

  public getStatut(): StatutCompte {
    if (this.typeCompte === TypeCompte.CHEQUE) {
      return StatutCompte.ACTIF;
    }

    if (!this.dateDeblocage) {
      return StatutCompte.ACTIF;
    }

    const now = new Date();
    if (this.dateDeblocage <= now) {
      return StatutCompte.ACTIF;
    }

    return StatutCompte.BLOQUE;
  }

  public getJoursRestants(): number {
    if (this.typeCompte === TypeCompte.CHEQUE || !this.dateDeblocage) {
      return 0;
    }

    const now = new Date();
    if (this.dateDeblocage <= now) {
      return 0;
    }

    const diffMs = this.dateDeblocage.getTime() - now.getTime();
    const diffJours = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return diffJours;
  }

  public isBloque(): boolean {
    return this.getStatut() === StatutCompte.BLOQUE;
  }

  public isDeleted(): boolean {
    return this.deletedAt !== null;
  }

  public getStatutLabel(): string {
    const statut = this.getStatut();
    if (statut === StatutCompte.ACTIF) {
      return 'Actif';
    }

    const joursRestants = this.getJoursRestants();
    return `Bloqué (${joursRestants}J)`;
  }

  public validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.numeroCompte || this.numeroCompte.trim().length === 0) {
      errors.push('Le numéro de compte est requis');
    }

    if (!this.clientId || this.clientId.trim().length === 0) {
      errors.push('Le client est requis');
    }

    if (!Object.values(TypeCompte).includes(this.typeCompte)) {
      errors.push('Type de compte invalide');
    }

    if (this.solde < 0) {
      errors.push('Le solde ne peut pas être négatif');
    }

    if (this.typeCompte === TypeCompte.EPARGNE && this.joursBloquage !== null) {
      if (this.joursBloquage < 1 || this.joursBloquage > 365) {
        errors.push('Le nombre de jours de blocage doit être entre 1 et 365');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}