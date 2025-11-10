export enum TypeTransaction {
  DEPOT = 'DEPOT',
  RETRAIT = 'RETRAIT',
}

export enum StatutTransaction {
  COMPLETE = 'COMPLETE',
  EN_ATTENTE = 'EN_ATTENTE',
  ECHOUE = 'ECHOUE',
}

export class TransactionEntity {
  constructor(
    public readonly id: string,
    public readonly idTransaction: string,
    public readonly compteId: string,
    public readonly numeroCompte: string,
    public readonly type: TypeTransaction,
    public readonly montant: number,
    public readonly date: Date,
    public readonly statut: StatutTransaction
  ) {}

  public static fromPrisma(data: any): TransactionEntity {
    return new TransactionEntity(
      data.id,
      data.idTransaction,
      data.compteId,
      data.numeroCompte,
      data.type as TypeTransaction,
      data.montant,
      data.date,
      data.statut as StatutTransaction
    );
  }

  public validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.idTransaction || this.idTransaction.trim().length === 0) {
      errors.push('L\'ID de transaction est requis');
    }

    if (!this.compteId || this.compteId.trim().length === 0) {
      errors.push('Le compte est requis');
    }

    if (!Object.values(TypeTransaction).includes(this.type)) {
      errors.push('Type de transaction invalide');
    }

    if (this.montant <= 0) {
      errors.push('Le montant doit être supérieur à zéro');
    }

    if (!Object.values(StatutTransaction).includes(this.statut)) {
      errors.push('Statut de transaction invalide');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}