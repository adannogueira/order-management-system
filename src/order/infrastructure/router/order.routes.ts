import type { Router as ExpressRouter, Request, Response } from 'express';
import { Router } from 'express';
import { AddOrderInputDto } from '@/order/application/dto/add-order.dto.js';
import { AddProductToOrderInputDto } from '@/order/application/dto/add-product-to-order.dto.js';
import { ChangeOrderStatusInputDto } from '@/order/application/dto/change-order-status.dto.js';
import { ListOrdersInputDto } from '@/order/application/dto/list-orders.dto.js';
import { AddOrderUseCase } from '@/order/application/use-cases/add-order.use-case.js';
import { AddProductToOrderUseCase } from '@/order/application/use-cases/add-product-to-order.use-case.js';
import { CancelOrderUseCase } from '@/order/application/use-cases/cancel-order.use-case.js';
import { ChangeOrderStatusUseCase } from '@/order/application/use-cases/change-order-status.use-case.js';
import { GetOrderUseCase } from '@/order/application/use-cases/get-order.use-case.js';
import { ListOrdersUseCase } from '@/order/application/use-cases/list-orders.use-case.js';
import type { OrderStatus } from '@/order/domain/order/order.entity.js';
import { OrderRepository } from '@/order/infrastructure/repositories/order.repository.js';
import { ProductService } from '@/order/infrastructure/services/product.service.js';
import { ProductRepository } from '@/product/infrastructure/repositories/product.repository.js';
import { db } from '@/shared/infrastructure/database/connection.js';
import { type AuthenticatedRequest, authenticate } from '@/shared/middleware/auth.middleware.js';
import { validate } from '@/shared/middleware/validation.middleware.js';

export const createOrderRouter = (): ExpressRouter => {
  const router = Router();

  const orderRepository = new OrderRepository(db);
  const productRepository = new ProductRepository(db);
  const productService = new ProductService(productRepository);

  const addOrderUseCase = new AddOrderUseCase(orderRepository, productService);
  const listOrdersUseCase = new ListOrdersUseCase(orderRepository);
  const getOrderUseCase = new GetOrderUseCase(orderRepository);
  const changeOrderStatusUseCase = new ChangeOrderStatusUseCase(orderRepository);
  const cancelOrderUseCase = new CancelOrderUseCase(orderRepository);
  const addProductToOrderUseCase = new AddProductToOrderUseCase(orderRepository, productService);

  router.post(
    '/',
    authenticate,
    validate(AddOrderInputDto),
    async (req: Request, res: Response) => {
      const { userId } = (req as AuthenticatedRequest).user;
      const result = await addOrderUseCase.execute(userId, req.body);
      res.status(201).json({ status: 'success', data: result });
    },
  );

  router.get(
    '/',
    authenticate,
    validate(ListOrdersInputDto),
    async (req: Request, res: Response) => {
      const { userId } = (req as AuthenticatedRequest).user;
      const result = await listOrdersUseCase.execute(userId, {
        status: req.query.status as OrderStatus | undefined,
        cursor: req.query.cursor as string | undefined,
        limit: Number(req.query.limit) || 10,
      });
      res.json({ status: 'success', data: result });
    },
  );

  router.get('/:id', authenticate, async (req: Request, res: Response) => {
    const orderId = req.params.id as string;
    const result = await getOrderUseCase.execute(orderId);
    res.json({ status: 'success', data: result });
  });

  router.put(
    '/:id',
    authenticate,
    validate(ChangeOrderStatusInputDto),
    async (req: Request, res: Response) => {
      const { userId } = (req as AuthenticatedRequest).user;
      const orderId = req.params.id as string;
      const result = await changeOrderStatusUseCase.execute(orderId, userId, req.body);
      res.json({ status: 'success', data: result });
    },
  );

  router.delete('/:id', authenticate, async (req: Request, res: Response) => {
    const { userId } = (req as AuthenticatedRequest).user;
    const orderId = req.params.id as string;
    const result = await cancelOrderUseCase.execute(orderId, userId);
    res.json({ status: 'success', data: result });
  });

  router.post(
    '/:id/items',
    authenticate,
    validate(AddProductToOrderInputDto),
    async (req: Request, res: Response) => {
      const { userId } = (req as AuthenticatedRequest).user;
      const orderId = req.params.id as string;
      const result = await addProductToOrderUseCase.execute(orderId, userId, req.body);
      res.json({ status: 'success', data: result });
    },
  );

  return router;
};
