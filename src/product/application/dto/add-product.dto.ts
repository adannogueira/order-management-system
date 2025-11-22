import { z } from 'zod';

export const AddProductInputDto = z
  .object({
    name: z.string().min(1).max(255).meta({ example: 'Premium Coffee Beans' }),
    price: z.number().positive(),
  })
  .meta({
    id: 'AddProductInputDto',
    description: 'Data required for adding a new product',
  });

export type AddProductInputDto = z.infer<typeof AddProductInputDto>;

export const AddProductOutputDto = z
  .object({
    id: z.uuid(),
    name: z.string().meta({ example: 'Premium Coffee Beans' }),
    price: z.number(),
  })
  .meta({
    id: 'AddProductResponse',
    description: 'Product response object',
  });

export type AddProductOutputDto = z.infer<typeof AddProductOutputDto>;
