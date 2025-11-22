import { type Kysely, sql } from 'kysely';
import type { DB } from '../types.js';

export async function up(db: Kysely<DB>): Promise<void> {
  await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`.execute(db);

  await db.schema
    .createTable('products')
    .addColumn('id', 'uuid', (col) => col.primaryKey().notNull())
    .addColumn('name', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('price', 'integer', (col) => col.notNull())
    .addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
    .addColumn('updated_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
    .execute();

  await db.schema
    .createIndex('products_name_trgm_index')
    .on('products')
    .using('gin')
    .expression(sql`name gin_trgm_ops`)
    .execute();

  await db.schema
    .createIndex('products_created_at_index')
    .on('products')
    .column('created_at')
    .execute();
}

export async function down(db: Kysely<DB>): Promise<void> {
  await db.schema.dropTable('products').execute();
}
