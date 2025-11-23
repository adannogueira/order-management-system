import { type Kysely, sql } from 'kysely';
import type { DB } from '../types.js';

export async function up(db: Kysely<DB>): Promise<void> {
  await db.schema
    .createTable('orders')
    .addColumn('id', 'uuid', (col) => col.primaryKey().notNull())
    .addColumn('customer_id', 'uuid', (col) =>
      col.references('users.id').onDelete('restrict').notNull(),
    )
    .addColumn('total_amount', 'integer', (col) => col.notNull())
    .addColumn('status', 'varchar(20)', (col) => col.notNull())
    .addColumn('items', 'jsonb', (col) => col.notNull())
    .addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
    .addColumn('updated_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
    .execute();

  await db.schema
    .createIndex('orders_customer_id_index')
    .on('orders')
    .column('customer_id')
    .execute();

  await db.schema.createIndex('orders_status_index').on('orders').column('status').execute();

  await db.schema
    .createIndex('orders_created_at_index')
    .on('orders')
    .column('created_at')
    .execute();

  await db.schema
    .createIndex('orders_customer_id_status_index')
    .on('orders')
    .columns(['customer_id', 'status'])
    .execute();
}

export async function down(db: Kysely<DB>): Promise<void> {
  await db.schema.dropTable('orders').execute();
}
