import { z } from 'zod';
import { OrderStatus } from '@/order/domain/order/order.entity.js';

export const OrderItemDto = z.object({
  productId: z.uuid(),
  name: z.string(),
  quantity: z.number(),
  price: z.number(),
});

export type OrderItemDto = z.infer<typeof OrderItemDto>;

export const CancelOrderOutputDto = z
  .object({
    id: z.uuid(),
    status: z.enum(OrderStatus),
  })
  .meta({
    id: 'CancelOrderOutputDto',
    description: 'Cancelled order',
  });

export type CancelOrderOutputDto = z.infer<typeof CancelOrderOutputDto>;
