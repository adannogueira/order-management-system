import type { DB } from '@shared/infrastructure/database/types.js';
import type { Kysely } from 'kysely';
import { User } from '@/user/domain/user/user.entity.js';
import type { IUserRepository } from '@/user/domain/user/user.repository.interface.js';

export class UserRepository implements IUserRepository {
  constructor(private readonly db: Kysely<DB>) {}

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.db
      .selectFrom('users')
      .selectAll()
      .where('email', '=', email)
      .executeTakeFirst();

    if (!user) return null;

    return User.from(user.id, user.email, user.password, user.createdAt, user.updatedAt);
  }

  async save(user: User): Promise<User> {
    const result = await this.db
      .insertInto('users')
      .values({
        id: user.id,
        email: user.email,
        password: user.password,
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    return User.from(result.id, result.email, result.password, result.createdAt, result.updatedAt);
  }
}
