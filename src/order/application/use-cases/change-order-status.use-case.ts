import type { IOrderRepository } from '@/order/domain/order/order.repository.interface.js';
import { ConflictError, NotFoundError } from '@/shared/application/application.error.js';
import type {
  ChangeOrderStatusInputDto,
  ChangeOrderStatusOutputDto,
} from '../dto/change-order-status.dto.js';

export class ChangeOrderStatusUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(
    orderId: string,
    customerId: string,
    data: ChangeOrderStatusInputDto,
  ): Promise<ChangeOrderStatusOutputDto> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    if (order.customerId !== customerId) throw new NotFoundError('Order not found');
    if (!order.canTransitionToStatus(data.status)) {
      throw new ConflictError('Cannot change order to the requested status');
    }
    order.changeStatus(data.status);
    const updatedOrder = await this.orderRepository.update(order);
    return updatedOrder.toJSON();
  }
}
