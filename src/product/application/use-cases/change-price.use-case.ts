import type { IProductRepository } from '@/product/domain/product/product.repository.interface.js';
import type { ChangePriceInputDto, ChangePriceOutputDto } from '../dto/change-price.dto.js';
import { NotFoundError } from '@/shared/application/application.error.js';

export class ChangePriceUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(productId: string, data: ChangePriceInputDto): Promise<ChangePriceOutputDto> {
    const product = await this.productRepository.findById(productId);
    if (!product) throw new NotFoundError('Product not found');

    const updatedProduct = product.changePrice(data.newPrice);
    const savedProduct = await this.productRepository.update(updatedProduct);

    return savedProduct.toJSON();
  }
}
