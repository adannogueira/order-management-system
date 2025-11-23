import { z } from 'zod';
import { OrderStatus } from '@/order/domain/order/order.entity.js';

export const OrderItemInputDto = z.object({
  productId: z.uuid('Product ID must be a valid UUID'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
});

export type OrderItemInputDto = z.infer<typeof OrderItemInputDto>;

export const AddOrderInputDto = z
  .object({
    items: z.array(OrderItemInputDto).min(1, 'Order must have at least one item'),
  })
  .meta({
    id: 'AddOrderInputDto',
    description: 'Data required for creating a new order',
  });

export type AddOrderInputDto = z.infer<typeof AddOrderInputDto>;

export const OrderItemOutputDto = z.object({
  productId: z.uuid(),
  name: z.string(),
  quantity: z.number(),
  price: z.number(),
});

export type OrderItemOutputDto = z.infer<typeof OrderItemOutputDto>;

export const AddOrderOutputDto = z
  .object({
    id: z.uuid(),
    customerId: z.uuid(),
    totalAmount: z.number(),
    status: z.enum(OrderStatus),
    items: z.array(OrderItemOutputDto),
  })
  .meta({
    id: 'AddOrderOutputDto',
    description: 'Order response object',
  });

export type AddOrderOutputDto = z.infer<typeof AddOrderOutputDto>;
