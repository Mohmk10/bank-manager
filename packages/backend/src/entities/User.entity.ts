export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly password: string,  // Ajout
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  public getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  public static fromPrisma(data: any): UserEntity {
    return new UserEntity(
      data.id,
      data.email,
      data.firstName,
      data.lastName,
      data.password,  // Ajout
      data.createdAt,
      data.updatedAt
    );
  }

  public validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.email || !this.email.includes('@')) {
      errors.push('Invalid email format');
    }

    if (!this.firstName || this.firstName.trim().length === 0) {
      errors.push('First name is required');
    }

    if (!this.lastName || this.lastName.trim().length === 0) {
      errors.push('Last name is required');
    }

    if (!this.password || this.password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}