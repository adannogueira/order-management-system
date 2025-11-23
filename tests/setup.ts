import { config } from 'dotenv';
import { CamelCasePlugin, Kysely, PostgresDialect, sql } from 'kysely';
import { Pool } from 'pg';
import { afterAll, beforeEach } from 'vitest';
import type { DB } from '../src/shared/infrastructure/database/types.js';

config({ path: '.env.test', quiet: true });

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await clearDatabase();
});

async function clearDatabase() {
  const tables = ['public.users', 'public.products', 'public.orders'] as const;
  const dialect = new PostgresDialect({
    pool: new Pool({ connectionString: process.env.DATABASE_URL }),
  });
  const db = new Kysely<DB>({ dialect, plugins: [new CamelCasePlugin()] });
  await db.executeQuery(
    sql`TRUNCATE TABLE ${sql.raw(tables.join(', '))} RESTART IDENTITY CASCADE`.compile(db),
  );
  await db.destroy();
}
