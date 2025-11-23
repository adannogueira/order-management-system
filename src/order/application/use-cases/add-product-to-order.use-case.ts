import type { IOrderRepository } from '@/order/domain/order/order.repository.interface.js';
import type { IProductService } from '@/order/domain/product/product.service.interface.js';
import { ConflictError, NotFoundError } from '@/shared/application/application.error.js';
import type {
  AddProductToOrderInputDto,
  AddProductToOrderOutputDto,
} from '../dto/add-product-to-order.dto.js';

export class AddProductToOrderUseCase {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly productService: IProductService,
  ) {}

  async execute(
    orderId: string,
    customerId: string,
    data: AddProductToOrderInputDto,
  ): Promise<AddProductToOrderOutputDto> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    if (order.customerId !== customerId) throw new NotFoundError('Order not found');
    if (!order.canAddProducts()) {
      throw new ConflictError('Cannot add products to order in its current status');
    }
    const product = await this.productService.getProductById(data.productId);
    if (!product) {
      throw new NotFoundError(`Product with id ${data.productId} not found`);
    }
    order.addProduct({
      productId: product.id,
      name: product.name,
      quantity: data.quantity,
      price: product.price,
    });
    const savedOrder = await this.orderRepository.update(order);
    return savedOrder.toJSON();
  }
}
