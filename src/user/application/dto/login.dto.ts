import z from 'zod';

export const LoginInputDto = z
  .object({
    email: z.email().meta({ example: 'user@example.com' }),
    password: z.string().min(6),
  })
  .meta({
    id: 'LoginDto',
    description: 'Request body for user login',
  });

export type LoginInputDto = z.infer<typeof LoginInputDto>;

export const LoginOutputDto = z
  .object({
    user: z.object({
      id: z.uuid(),
      email: z.email().meta({ example: 'user@example.com' }),
    }),
    token: z.string().meta({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
  })
  .meta({
    id: 'LoginResponse',
    description: 'Login response with user data and authentication token',
  });

export type LoginOutputDto = z.infer<typeof LoginOutputDto>;
