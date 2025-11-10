export class ClientEntity {
  constructor(
    public readonly id: string,
    public readonly prenom: string,
    public readonly nom: string,
    public readonly email: string,
    public readonly telephone: string,
    public readonly adresse: string | null,
    public readonly deletedAt: Date | null,
    public readonly dateCreation: Date,
    public readonly dateModification: Date
  ) {}

  public static fromPrisma(data: any): ClientEntity {
    return new ClientEntity(
      data.id,
      data.prenom,
      data.nom,
      data.email,
      data.telephone,
      data.adresse,
      data.deletedAt,
      data.dateCreation,
      data.dateModification
    );
  }

  public getNomComplet(): string {
    return `${this.prenom} ${this.nom}`;
  }

  public isDeleted(): boolean {
    return this.deletedAt !== null;
  }

  public validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.prenom || this.prenom.trim().length === 0) {
      errors.push('Le prénom est requis');
    }

    if (!this.nom || this.nom.trim().length === 0) {
      errors.push('Le nom est requis');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.email || !emailRegex.test(this.email)) {
      errors.push('Email invalide');
    }

    if (!this.telephone || this.telephone.trim().length === 0) {
      errors.push('Le téléphone est requis');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}