import type { Router as ExpressRouter } from 'express';
import { Router } from 'express';
import { createOrderRouter } from '@/order/infrastructure/router/order.routes.js';
import { createProductRouter } from '@/product/infrastructure/router/product.routes.js';
import { createUserRouter } from '@/user/infrastructure/router/user.routes.js';

export const createApiRouter = (): ExpressRouter => {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  router.use('/auth', createUserRouter());
  router.use('/products', createProductRouter());
  router.use('/orders', createOrderRouter());

  return router;
};
