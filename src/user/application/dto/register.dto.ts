import { z } from 'zod';

export const RegisterInputDto = z
  .object({
    email: z.email().meta({ example: 'user@example.com' }),
    password: z.string().min(6),
  })
  .meta({
    id: 'RegisterInputDto',
    description: 'Data required for user registration',
  });

export type RegisterInputDto = z.infer<typeof RegisterInputDto>;

export const RegisterOutputDto = z
  .object({
    id: z.uuid(),
    email: z.email().meta({ example: 'user@example.com' }),
  })
  .meta({
    id: 'RegisterResponse',
    description: 'User response object',
  });

export type RegisterOutputDto = z.infer<typeof RegisterOutputDto>;
