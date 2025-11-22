import { z } from 'zod';
import type { ZodOpenApiPathsObject } from 'zod-openapi';

const HealthResponseDto = z.object({
  status: z.literal('ok'),
  timestamp: z.iso.datetime(),
});

export const healthPaths: ZodOpenApiPathsObject = {
  '/health': {
    get: {
      summary: 'Health check',
      description: 'Returns the health status of the API',
      tags: ['Health'],
      responses: {
        '200': {
          description: 'API is healthy',
          content: {
            'application/json': {
              schema: HealthResponseDto,
            },
          },
        },
      },
    },
  },
};
