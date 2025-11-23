import { env } from '@shared/config/env.js';
import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { createDocument } from 'zod-openapi';
import { healthPaths } from './paths/health.paths.js';
import { orderPaths } from './paths/order.paths.js';
import { productPaths } from './paths/product.paths.js';
import { userPaths } from './paths/user.paths.js';

export const generateOpenApiDocument = () => {
  const paths: ZodOpenApiPathsObject = {
    ...healthPaths,
    ...userPaths,
    ...productPaths,
    ...orderPaths,
  };

  return createDocument({
    openapi: '3.1.0',
    info: {
      title: 'Order Management API',
      version: '1.0.0',
      description: 'A backend API for order management system with Express, TypeScript and Zod',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}${env.API_PREFIX}`,
        description: 'Development server',
      },
    ],
    paths,
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Bearer token authentication',
        },
      },
    },
  });
};
