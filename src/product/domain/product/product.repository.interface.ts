import type { Product } from './product.entity.js';

export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
}

export interface CursorPaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface IProductRepository {
  findByName(name: string): Promise<Product | null>;
  searchByName(name: string): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findAll(pagination: CursorPaginationParams): Promise<CursorPaginatedResult<Product>>;
  findAllInIds(ids: string[]): Promise<Product[]>;
  save(product: Product): Promise<Product>;
  update(product: Product): Promise<Product>;
}
