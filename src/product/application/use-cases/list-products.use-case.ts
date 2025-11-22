import type { IProductRepository } from '@/product/domain/product/product.repository.interface.js';
import type { ListProductsInputDto, ListProductsResponseDto } from '../dto/list-products.dto.js';

export class ListProductsUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(data: ListProductsInputDto): Promise<ListProductsResponseDto> {
    const { cursor, limit } = data;
    const { items, nextCursor, hasMore } = await this.productRepository.findAll({ cursor, limit });
    return {
      items: items.map((product) => product.toJSON()),
      nextCursor,
      hasMore,
    };
  }
}
