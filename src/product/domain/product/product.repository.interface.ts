import type { Product } from './product.entity.js';

export interface IProductRepository {
  findByName(name: string): Promise<Product | null>;
  searchByName(name: string): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findAll(): Promise<Product[]>;
  save(product: Product): Promise<Product>;
  update(product: Product): Promise<Product>;
}
