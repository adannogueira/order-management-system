import { z } from 'zod';

export const FindProductInputDto = z
  .object({
    name: z.string().min(1).meta({ example: 'coffee' }),
  })
  .meta({
    id: 'FindProductInputDto',
    description: 'Search criteria for finding products by name',
  });

export type FindProductInputDto = z.infer<typeof FindProductInputDto>;

export const FindProductOutputDto = z
  .object({
    id: z.uuid(),
    name: z.string(),
    price: z.number(),
  })
  .meta({
    id: 'ProductSearchResult',
    description: 'Product search result',
  });

export type FindProductOutputDto = z.infer<typeof FindProductOutputDto>;
