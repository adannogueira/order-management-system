import { z } from 'zod';
import { OrderStatus } from '@/order/domain/order/order.entity.js';

export const AddProductToOrderInputDto = z
  .object({
    productId: z.uuid('Product ID must be a valid UUID'),
    quantity: z.number().int().positive('Quantity must be a positive integer'),
  })
  .meta({
    id: 'AddProductToOrderInputDto',
    description: 'Data for adding a product to an order',
  });

export type AddProductToOrderInputDto = z.infer<typeof AddProductToOrderInputDto>;

export const OrderItemDto = z.object({
  productId: z.uuid(),
  name: z.string(),
  quantity: z.number(),
  price: z.number(),
});

export type OrderItemDto = z.infer<typeof OrderItemDto>;

export const AddProductToOrderOutputDto = z
  .object({
    id: z.uuid(),
    customerId: z.uuid(),
    totalAmount: z.number(),
    status: z.enum(OrderStatus),
    items: z.array(OrderItemDto),
  })
  .meta({
    id: 'AddProductToOrderOutputDto',
    description: 'Updated order with new product',
  });

export type AddProductToOrderOutputDto = z.infer<typeof AddProductToOrderOutputDto>;
