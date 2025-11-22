import { z } from 'zod';

export const ListProductsOutputDto = z
  .object({
    id: z.uuid(),
    name: z.string(),
    price: z.number(),
  })
  .meta({
    id: 'Product',
    description: 'Product object',
  });

export type ListProductsOutputDto = z.infer<typeof ListProductsOutputDto>;
