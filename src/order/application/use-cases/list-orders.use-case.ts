import type { IOrderRepository } from '@/order/domain/order/order.repository.interface.js';
import type { ListOrdersInputDto, ListOrdersOutputDto } from '../dto/list-orders.dto.js';

export class ListOrdersUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(customerId: string, data: ListOrdersInputDto): Promise<ListOrdersOutputDto> {
    const { cursor, limit, status } = data;
    const { items, nextCursor, hasMore } = await this.orderRepository.findByCustomerId(
      customerId,
      { status },
      { cursor, limit },
    );
    return {
      items: items.map((order) => order.toJSON()),
      nextCursor,
      hasMore,
    };
  }
}
