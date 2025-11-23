import { OrderStatus } from '@/order/domain/order/order.entity.js';
import type { IOrderRepository } from '@/order/domain/order/order.repository.interface.js';
import { ConflictError, NotFoundError } from '@/shared/application/application.error.js';
import type { CancelOrderOutputDto } from '../dto/cancel-order.dto.js';

export class CancelOrderUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(orderId: string, customerId: string): Promise<CancelOrderOutputDto> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    if (order.customerId !== customerId) throw new NotFoundError('Order not found');
    if (!order.canTransitionToStatus(OrderStatus.CANCELLED)) {
      throw new ConflictError('Cannot cancel order in its current status');
    }
    order.cancel();
    const cancelledOrder = await this.orderRepository.update(order);
    return { id: cancelledOrder.id, status: cancelledOrder.status };
  }
}
