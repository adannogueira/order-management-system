import { logger } from '@shared/infrastructure/logger/logger.js';
import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ZodError } from 'zod';

export interface ErrorResponse {
  status: 'error';
  message: string;
  code: string;
  details?: unknown;
}

export const errorHandler = (
  err: Error & { code?: StatusCodes },
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  logger.error('Error occurred', {
    error: err.message,
    stack: err.stack,
    name: err.name,
  });

  if (err instanceof ZodError) {
    res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      status: 'error',
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.issues,
    });
    return;
  }

  if (err?.code) {
    res.status(err.code).json({
      status: 'error',
      message: err.message,
      code: StatusCodes[err.code],
    });
    return;
  }

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    code: 'INTERNAL_SERVER_ERROR',
  });
};
