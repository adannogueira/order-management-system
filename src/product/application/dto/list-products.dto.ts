import { z } from 'zod';

export const ListProductsInputDto = z
  .object({
    cursor: z.iso.datetime().optional(),
    limit: z.coerce.number().int().positive().max(100).default(10),
  })
  .meta({
    id: 'ListProductsInputDto',
    description: 'Cursor-based pagination parameters for listing products',
  });

export type ListProductsInputDto = z.infer<typeof ListProductsInputDto>;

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

export const ListProductsResponseDto = z
  .object({
    items: z.array(ListProductsOutputDto),
    nextCursor: z.string().nullable(),
    hasMore: z.boolean(),
  })
  .meta({
    id: 'ListProductsResponse',
    description: 'Cursor-based paginated list of products',
  });

export type ListProductsResponseDto = z.infer<typeof ListProductsResponseDto>;
