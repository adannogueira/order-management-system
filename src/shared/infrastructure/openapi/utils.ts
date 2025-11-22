import z from 'zod';

export const SuccessResponse = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z
    .object({
      status: z.literal('success'),
      data: dataSchema,
    })
    .meta({
      description: 'Successful response',
    });

export const ErrorResponse = z
  .object({
    status: z.literal('error'),
    message: z.string(),
    code: z.string(),
    details: z.unknown().optional(),
  })
  .meta({
    id: 'ErrorResponse',
    description: 'Error response object',
  });

export type ErrorResponse = z.infer<typeof ErrorResponse>;
