import type { NextFunction, Request, Response } from 'express';
import type { ZodObject } from 'zod';

export const validate = (schema: ZodObject) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      schema.parse({ ...req.body, ...req.params, ...req.query });
      next();
    } catch (error) {
      next(error);
    }
  };
};
