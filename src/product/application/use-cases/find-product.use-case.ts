import type { IProductRepository } from '@/product/domain/product/product.repository.interface.js';
import type { FindProductInputDto, FindProductOutputDto } from '../dto/find-product.dto.js';

export class FindProductUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(data: FindProductInputDto): Promise<FindProductOutputDto[]> {
    const products = await this.productRepository.searchByName(data.name);
    return products.map((product) => product.toJSON());
  }
}
