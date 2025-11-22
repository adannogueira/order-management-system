import type { IProductRepository } from '@/product/domain/product/product.repository.interface.js';
import type { ListProductsOutputDto } from '../dto/list-products.dto.js';

export class ListProductsUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(): Promise<ListProductsOutputDto[]> {
    const products = await this.productRepository.findAll();
    return products.map((product) => product.toJSON());
  }
}
