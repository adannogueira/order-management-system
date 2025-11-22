import type { Router as ExpressRouter } from 'express';
import { Router } from 'express';
import { createUserRouter } from '@/user/infrastructure/router/user.routes.js';
import { createProductRouter } from '@/product/infrastructure/router/product.routes.js';

export const createApiRouter = (): ExpressRouter => {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  router.use('/auth', createUserRouter());
  router.use('/products', createProductRouter());

  return router;
};
