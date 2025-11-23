import type { DB } from '@shared/infrastructure/database/types.js';
import type { Kysely } from 'kysely';
import { sql } from 'kysely';
import { Order, type OrderStatus } from '@/order/domain/order/order.entity.js';
import type {
  CursorPaginatedResult,
  CursorPaginationParams,
  IOrderRepository,
  OrderFilterParams,
} from '@/order/domain/order/order.repository.interface.js';

export class OrderRepository implements IOrderRepository {
  constructor(private readonly db: Kysely<DB>) {}

  async findById(id: string): Promise<Order | null> {
    const order = await this.db
      .selectFrom('orders')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirst();

    if (!order) return null;

    return Order.from(
      order.id,
      order.customerId,
      order.status as OrderStatus,
      order.items,
      order.totalAmount,
      order.createdAt,
      order.updatedAt,
    );
  }

  async findByCustomerId(
    customerId: string,
    filters: OrderFilterParams,
    pagination: CursorPaginationParams,
  ): Promise<CursorPaginatedResult<Order>> {
    const { cursor, limit } = pagination;
    const { status } = filters;

    let query = this.db
      .selectFrom('orders')
      .selectAll()
      .where('customerId', '=', customerId)
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc');

    if (status) {
      query = query.where('status', '=', status);
    }

    if (cursor) {
      const cursorDate = new Date(cursor);
      query = query.where('createdAt', '<', cursorDate);
    }

    const orders = await query.limit(limit + 1).execute();
    const hasMore = orders.length > limit;
    const items = hasMore ? orders.slice(0, limit) : orders;
    const lastItem = items[items.length - 1];
    const nextCursor = hasMore && lastItem ? lastItem.createdAt.toISOString() : null;

    return {
      items: items.map((order) =>
        Order.from(
          order.id,
          order.customerId,
          order.status as OrderStatus,
          order.items,
          order.totalAmount,
          order.createdAt,
          order.updatedAt,
        ),
      ),
      nextCursor,
      hasMore,
    };
  }

  async findAll(
    filters: OrderFilterParams,
    pagination: CursorPaginationParams,
  ): Promise<CursorPaginatedResult<Order>> {
    const { cursor, limit } = pagination;
    const { status } = filters;

    let query = this.db
      .selectFrom('orders')
      .selectAll()
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc');

    if (status) {
      query = query.where('status', '=', status);
    }

    if (cursor) {
      const cursorDate = new Date(cursor);
      query = query.where('createdAt', '<', cursorDate);
    }

    const orders = await query.limit(limit + 1).execute();
    const hasMore = orders.length > limit;
    const items = hasMore ? orders.slice(0, limit) : orders;
    const lastItem = items[items.length - 1];
    const nextCursor = hasMore && lastItem ? lastItem.createdAt.toISOString() : null;

    return {
      items: items.map((order) =>
        Order.from(
          order.id,
          order.customerId,
          order.status as OrderStatus,
          order.items,
          order.totalAmount,
          order.createdAt,
          order.updatedAt,
        ),
      ),
      nextCursor,
      hasMore,
    };
  }

  async save(order: Order): Promise<Order> {
    const result = await this.db
      .insertInto('orders')
      .values({
        id: order.id,
        customerId: order.customerId,
        totalAmount: order.totalAmountCents,
        status: order.status,
        items: sql`${JSON.stringify(order.items)}::jsonb`,
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    return Order.from(
      result.id,
      result.customerId,
      result.status as OrderStatus,
      result.items,
      result.totalAmount,
      result.createdAt,
      result.updatedAt,
    );
  }

  async update(order: Order): Promise<Order> {
    const result = await this.db
      .updateTable('orders')
      .set({
        totalAmount: order.totalAmountCents,
        status: order.status,
        items: sql`${JSON.stringify(order.items)}::jsonb`,
        updatedAt: new Date(),
      })
      .where('id', '=', order.id)
      .returningAll()
      .executeTakeFirstOrThrow();

    return Order.from(
      result.id,
      result.customerId,
      result.status as OrderStatus,
      result.items,
      result.totalAmount,
      result.createdAt,
      result.updatedAt,
    );
  }
}
