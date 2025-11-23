import { z } from 'zod';
import { OrderStatus } from '@/order/domain/order/order.entity.js';

export const ChangeOrderStatusInputDto = z
  .object({
    status: z.enum(OrderStatus, {
      message: 'Status must be one of: pending, processing, completed, cancelled',
    }),
  })
  .meta({
    id: 'ChangeOrderStatusInputDto',
    description: 'Data for changing order status',
  });

export type ChangeOrderStatusInputDto = z.infer<typeof ChangeOrderStatusInputDto>;

export const OrderItemDto = z.object({
  productId: z.uuid(),
  name: z.string(),
  quantity: z.number(),
  price: z.number(),
});

export type OrderItemDto = z.infer<typeof OrderItemDto>;

export const ChangeOrderStatusOutputDto = z
  .object({
    id: z.uuid(),
    customerId: z.uuid(),
    totalAmount: z.number(),
    status: z.enum(OrderStatus),
    items: z.array(OrderItemDto),
  })
  .meta({
    id: 'ChangeOrderStatusOutputDto',
    description: 'Updated order',
  });

export type ChangeOrderStatusOutputDto = z.infer<typeof ChangeOrderStatusOutputDto>;
