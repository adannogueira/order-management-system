import type { DB } from '@shared/infrastructure/database/types.js';
import type { Kysely } from 'kysely';
import { sql } from 'kysely';
import { Product } from '@/product/domain/product/product.entity.js';
import type { IProductRepository } from '@/product/domain/product/product.repository.interface.js';

export class ProductRepository implements IProductRepository {
  constructor(private readonly db: Kysely<DB>) {}

  async findByName(name: string): Promise<Product | null> {
    const product = await this.db
      .selectFrom('products')
      .selectAll()
      .where(sql`LOWER(name)`, '=', name.toLowerCase())
      .executeTakeFirst();

    if (!product) return null;

    return Product.from(
      product.id,
      product.name,
      product.price,
      product.createdAt,
      product.updatedAt,
    );
  }

  async searchByName(name: string): Promise<Product[]> {
    const products = await this.db
      .selectFrom('products')
      .selectAll()
      .where(sql`similarity(name, ${name})`, '>', 0.3)
      .orderBy(sql`similarity(name, ${name})`, 'desc')
      .execute();

    return products.map((product) =>
      Product.from(
        product.id,
        product.name,
        product.price,
        product.createdAt,
        product.updatedAt,
      ),
    );
  }

  async findById(id: string): Promise<Product | null> {
    const product = await this.db
      .selectFrom('products')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirst();

    if (!product) return null;

    return Product.from(
      product.id,
      product.name,
      product.price,
      product.createdAt,
      product.updatedAt,
    );
  }

  async findAll(): Promise<Product[]> {
    const products = await this.db
      .selectFrom('products')
      .selectAll()
      .orderBy('name', 'asc')
      .execute();

    return products.map((product) =>
      Product.from(
        product.id,
        product.name,
        product.price,
        product.createdAt,
        product.updatedAt,
      ),
    );
  }

  async save(product: Product): Promise<Product> {
    const result = await this.db
      .insertInto('products')
      .values({
        id: product.id,
        name: product.name,
        price: product.priceInCents,
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    return Product.from(
      result.id,
      result.name,
      result.price,
      result.createdAt,
      result.updatedAt,
    );
  }

  async update(product: Product): Promise<Product> {
    const result = await this.db
      .updateTable('products')
      .set({ price: product.priceInCents })
      .where('id', '=', product.id)
      .returningAll()
      .executeTakeFirstOrThrow();

    return Product.from(
      result.id,
      result.name,
      result.price,
      result.createdAt,
      result.updatedAt,
    );
  }
}
