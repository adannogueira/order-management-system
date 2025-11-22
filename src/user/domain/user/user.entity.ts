import { randomUUID } from 'node:crypto';
import { compareSync, hashSync } from 'bcrypt';
import { z } from 'zod';

export type UserId = string;

export class User {
  private static readonly emailSchema = z.email({ message: 'email should be valid' });
  private static readonly passwordSchema = z
    .string({ message: 'password should be a string' })
    .min(6, 'password should be at least 6 characters long')
    .describe('Strong password containing at least 6 characters');

  private constructor(
    readonly id: UserId,
    readonly email: string,
    readonly password: string,
    readonly createdAt: Date,
    readonly updatedAt: Date,
  ) {}

  static create(emailData: string, plainPassword: string): User {
    const email = User.emailSchema.parse(emailData);
    const password = User.createPassword(plainPassword);
    const now = new Date();
    return new User(randomUUID(), email, password, now, now);
  }

  static from(id: string, email: string, hash: string, createdAt: Date, updatedAt: Date): User {
    return new User(id, email, hash, createdAt, updatedAt);
  }

  comparePassword(plainPassword: string): boolean {
    return compareSync(plainPassword, this.password);
  }

  toJSON() {
    return {
      id: this.id,
      email: this.email,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  private static createPassword(plainPassword: string): string {
    const password = User.passwordSchema.parse(plainPassword);
    const hash = hashSync(password, 10);
    return hash;
  }
}
