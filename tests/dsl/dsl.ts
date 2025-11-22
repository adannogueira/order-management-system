import type { Express } from 'express';
import { auth } from './user.dsl.js';
import { product } from './product.dsl.js';

export const dsl = (app: Express) =>
  Object.freeze({
    user: auth(app),
    product: product(app),
  });

export type DSL = ReturnType<typeof dsl>;
