import type { Router as ExpressRouter, Request, Response } from 'express';
import { Router } from 'express';
import { db } from '@/shared/infrastructure/database/connection.js';
import { type AuthenticatedRequest, authenticate } from '@/shared/middleware/auth.middleware.js';
import { authLimiter } from '@/shared/middleware/rate-limiting.middleware.js';
import { validate } from '@/shared/middleware/validation.middleware.js';
import { LoginInputDto } from '@/user/application/dto/login.dto.js';
import { RegisterInputDto } from '@/user/application/dto/register.dto.js';
import { LoginUseCase } from '@/user/application/use-cases/login-user.use-case.js';
import { RegisterUseCase } from '@/user/application/use-cases/register.use-case.js';
import { WhoAmIUseCase } from '@/user/application/use-cases/who-am-i.use-case.js';
import { UserRepository } from '../repositories/user.repository.js';

export const createUserRouter = (): ExpressRouter => {
  const router = Router();

  const userRepository = new UserRepository(db);

  const registerUseCase = new RegisterUseCase(userRepository);
  const loginUseCase = new LoginUseCase(userRepository);
  const whoAmIUseCase = new WhoAmIUseCase(userRepository);

  router.post(
    '/register',
    authLimiter,
    validate(RegisterInputDto),
    async (req: Request, res: Response) => {
      const result = await registerUseCase.execute(req.body);
      res.status(201).json({ status: 'success', data: result });
    },
  );

  router.post(
    '/login',
    authLimiter,
    validate(LoginInputDto),
    async (req: Request, res: Response) => {
      const result = await loginUseCase.execute(req.body);
      res.json({ status: 'success', data: result });
    },
  );

  router.get('/whoami', authenticate, async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const result = await whoAmIUseCase.execute(authenticatedReq.user.email);
    res.json({ status: 'success', data: result });
  });

  return router;
};
