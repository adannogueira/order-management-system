import { env } from '@shared/config/env.js';
import { logger } from '@shared/infrastructure/logger/logger.js';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
  };
}

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'No authorization token provided',
      code: 'UNAUTHORIZED',
    });
    return;
  }

  const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : authHeader;
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      userId: number;
      email: string;
    };

    (req as AuthenticatedRequest).user = decoded;
    next();
  } catch (error) {
    logger.warn('Invalid token attempt', {
      ip: req.ip,
      path: req.path,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid or expired token',
      code: 'UNAUTHORIZED',
    });
  }
};
