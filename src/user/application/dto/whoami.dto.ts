import { z } from 'zod';

export const WhoAmIInputDto = z.email().meta({
  id: 'WhoAmIInputDto',
  description: 'Email of the current user',
  example: 'user@example.com',
});

export type WhoAmIInputDto = z.infer<typeof WhoAmIInputDto>;

export const WhoAmIOutputDto = z
  .object({
    id: z.uuid(),
    email: z.email().meta({ example: 'user@example.com' }),
  })
  .meta({
    id: 'UserResponse',
    description: 'User response object',
  });

export type WhoAmIOutputDto = z.infer<typeof WhoAmIOutputDto>;
