import { z } from 'zod';
import { OrderStatus } from '@/order/domain/order/order.entity.js';

export const ListOrdersInputDto = z
  .object({
    status: z.enum(OrderStatus).optional(),
    cursor: z.string().optional(),
    limit: z.coerce.number().int().positive().max(100).default(10),
  })
  .meta({
    id: 'ListOrdersInputDto',
    description: 'Parameters for listing orders',
  });

export type ListOrdersInputDto = z.infer<typeof ListOrdersInputDto>;

export const OrderItemDto = z.object({
  productId: z.uuid(),
  name: z.string(),
  quantity: z.number(),
  price: z.number(),
});

export type OrderItemDto = z.infer<typeof OrderItemDto>;

export const OrderDto = z.object({
  id: z.uuid(),
  customerId: z.uuid(),
  totalAmount: z.number(),
  status: z.enum(OrderStatus),
  items: z.array(OrderItemDto),
});

export type OrderDto = z.infer<typeof OrderDto>;

export const ListOrdersOutputDto = z
  .object({
    items: z.array(OrderDto),
    nextCursor: z.string().nullable(),
    hasMore: z.boolean(),
  })
  .meta({
    id: 'ListOrdersOutputDto',
    description: 'Paginated list of orders',
  });

export type ListOrdersOutputDto = z.infer<typeof ListOrdersOutputDto>;
