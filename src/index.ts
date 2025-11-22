import 'dotenv/config';
import { createApp } from './app.js';
import { env } from './shared/config/env.js';
import { db } from './shared/infrastructure/database/connection.js';
import { logger } from './shared/infrastructure/logger/logger.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info('Server started', {
    port: env.PORT,
    environment: env.NODE_ENV,
    apiPrefix: env.API_PREFIX,
  });
});

const gracefulShutdown = async () => {
  logger.info('Shutting down gracefully...');
  server.close(async () => {
    await db.destroy();
    logger.info('Server closed');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Forced shutdown');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
