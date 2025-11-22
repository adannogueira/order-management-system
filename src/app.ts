import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './shared/config/env.js';
import { corsOptions } from './shared/config/security.js';
import { generateOpenApiDocument } from './shared/infrastructure/openapi/openapi.config.js';
import { errorHandler } from './shared/middleware/error-handler.middleware.js';
import { apiLimiter } from './shared/middleware/rate-limiting.middleware.js';
import { requestLogger } from './shared/middleware/request-logger.middleware.js';
import { createApiRouter } from './shared/router/index.js';

export function createApp() {
  const app = express();

  // Security
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(apiLimiter);

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logging
  app.use(requestLogger);

  // Documentation
  const openApiDocument = generateOpenApiDocument();
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

  // Routes
  app.use(env.API_PREFIX, createApiRouter());

  // Error handling
  app.use(errorHandler);

  return app;
}
