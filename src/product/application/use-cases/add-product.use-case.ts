import { Product } from '@/product/domain/product/product.entity.js';
import type { IProductRepository } from '@/product/domain/product/product.repository.interface.js';
import type { AddProductInputDto, AddProductOutputDto } from '../dto/add-product.dto.js';
import { ConflictError } from '@/shared/application/application.error.js';

export class AddProductUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(data: AddProductInputDto): Promise<AddProductOutputDto> {
    const existingProduct = await this.productRepository.findByName(data.name);
    if (existingProduct) {
      throw new ConflictError('Product with this name already exists');
    }

    const product = Product.create(data.name, data.price);
    const createdProduct = await this.productRepository.save(product);
    
    return createdProduct.toJSON();
  }
}
