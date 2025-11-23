import type { IOrderRepository } from '@/order/domain/order/order.repository.interface.js';
import { NotFoundError } from '@/shared/application/application.error.js';
import type { GetOrderOutputDto } from '../dto/get-order.dto.js';

export class GetOrderUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(orderId: string): Promise<GetOrderOutputDto> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    return order.toJSON();
  }
}
