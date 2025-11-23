import { Order, type OrderItem } from '@/order/domain/order/order.entity.js';
import type { IOrderRepository } from '@/order/domain/order/order.repository.interface.js';
import type {
  IProductService,
  ProductData,
} from '@/order/domain/product/product.service.interface.js';
import { NotFoundError } from '@/shared/application/application.error.js';
import type { AddOrderInputDto, AddOrderOutputDto } from '../dto/add-order.dto.js';

export class AddOrderUseCase {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly productService: IProductService,
  ) {}

  async execute(customerId: string, data: AddOrderInputDto): Promise<AddOrderOutputDto> {
    const productIds = data.items.map((item) => item.productId);
    const products = await this.productService.getProductsByIds(productIds);
    const orderItems = this.mapProductsToOrderItems(data.items, products);
    const order = Order.create(customerId, orderItems);
    const savedOrder = await this.orderRepository.save(order);
    return savedOrder.toJSON();
  }

  private mapProductsToOrderItems(
    requestedItems: AddOrderInputDto['items'],
    products: ProductData[],
  ): OrderItem[] {
    const orderItems: OrderItem[] = requestedItems.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new NotFoundError(`Product with id ${item.productId} not found`);
      }
      return {
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
      };
    });
    return orderItems;
  }
}
