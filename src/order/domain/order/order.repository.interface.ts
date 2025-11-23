import type { Order, OrderStatus } from './order.entity.js';

export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
}

export interface CursorPaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface OrderFilterParams {
  status?: OrderStatus;
}

export interface IOrderRepository {
  findById(id: string): Promise<Order | null>;
  findByCustomerId(
    customerId: string,
    filters: OrderFilterParams,
    pagination: CursorPaginationParams,
  ): Promise<CursorPaginatedResult<Order>>;
  findAll(
    filters: OrderFilterParams,
    pagination: CursorPaginationParams,
  ): Promise<CursorPaginatedResult<Order>>;
  save(order: Order): Promise<Order>;
  update(order: Order): Promise<Order>;
}
