import { z } from 'zod';
import { OrderStatus } from '@/order/domain/order/order.entity.js';

export const GetOrderInputDto = z
  .object({
    id: z.uuid('Order ID must be a valid UUID'),
  })
  .meta({
    id: 'GetOrderInputDto',
    description: 'Parameters for getting an order',
  });

export type GetOrderInputDto = z.infer<typeof GetOrderInputDto>;

export const OrderItemDto = z.object({
  productId: z.uuid(),
  name: z.string(),
  quantity: z.number(),
  price: z.number(),
});

export type OrderItemDto = z.infer<typeof OrderItemDto>;

export const GetOrderOutputDto = z
  .object({
    id: z.uuid(),
    customerId: z.uuid(),
    totalAmount: z.number(),
    status: z.enum(OrderStatus),
    items: z.array(OrderItemDto),
  })
  .meta({
    id: 'GetOrderOutputDto',
    description: 'Order details',
  });

export type GetOrderOutputDto = z.infer<typeof GetOrderOutputDto>;
