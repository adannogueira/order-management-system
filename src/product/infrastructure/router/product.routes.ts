import type { Router as ExpressRouter, Request, Response } from 'express';
import { Router } from 'express';
import { db } from '@/shared/infrastructure/database/connection.js';
import { authenticate } from '@/shared/middleware/auth.middleware.js';
import { validate } from '@/shared/middleware/validation.middleware.js';
import { AddProductInputDto } from '@/product/application/dto/add-product.dto.js';
import { ChangePriceRequestDto } from '@/product/application/dto/change-price.dto.js';
import { FindProductInputDto } from '@/product/application/dto/find-product.dto.js';
import { ListProductsInputDto } from '@/product/application/dto/list-products.dto.js';
import { AddProductUseCase } from '@/product/application/use-cases/add-product.use-case.js';
import { ChangePriceUseCase } from '@/product/application/use-cases/change-price.use-case.js';
import { FindProductUseCase } from '@/product/application/use-cases/find-product.use-case.js';
import { ListProductsUseCase } from '@/product/application/use-cases/list-products.use-case.js';
import { ProductRepository } from '../repositories/product.repository.js';

export const createProductRouter = (): ExpressRouter => {
  const router = Router();

  const productRepository = new ProductRepository(db);

  const addProductUseCase = new AddProductUseCase(productRepository);
  const listProductsUseCase = new ListProductsUseCase(productRepository);
  const findProductUseCase = new FindProductUseCase(productRepository);
  const changePriceUseCase = new ChangePriceUseCase(productRepository);

  router.post(
    '/',
    authenticate,
    validate(AddProductInputDto),
    async (req: Request, res: Response) => {
      const result = await addProductUseCase.execute(req.body);
      res.status(201).json({ status: 'success', data: result });
    },
  );

  router.patch(
    '/:id/price', 
    authenticate,
    validate(ChangePriceRequestDto),
    async (req: Request, res: Response) => {
      const productId = req.params.id as string;
      const result = await changePriceUseCase.execute(productId, req.body);
      res.json({ status: 'success', data: result });
    },
  );

  router.get('/', validate(ListProductsInputDto), async (req: Request, res: Response) => {
    const result = await listProductsUseCase.execute({
      cursor: req.query.cursor as string | undefined,
      limit: Number(req.query.limit) || 10,
    });
    res.json({ status: 'success', data: result });
  });

  router.get('/search', validate(FindProductInputDto), async (req: Request, res: Response) => {
    const result = await findProductUseCase.execute({ name: req.query.name as string });
    res.json({ status: 'success', data: result });
  });

  return router;
};
