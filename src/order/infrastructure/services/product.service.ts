import type {
  IProductService,
  ProductData,
} from '@/order/domain/product/product.service.interface.js';
import type { IProductRepository } from '@/product/domain/product/product.repository.interface.js';

export class ProductService implements IProductService {
  constructor(private readonly productRepository: IProductRepository) {}

  async getProductById(id: string): Promise<ProductData | null> {
    const product = await this.productRepository.findById(id);
    if (!product) return null;
    return { id: product.id, name: product.name, price: product.price };
  }

  async getProductsByIds(ids: string[]): Promise<ProductData[]> {
    const products = await this.productRepository.findAllInIds(ids);
    return products.map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
    }));
  }
}
