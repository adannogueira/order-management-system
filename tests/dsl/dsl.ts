import type { Express } from 'express';
import { order } from './order.dsl.js';
import { product } from './product.dsl.js';
import { auth } from './user.dsl.js';

export const dsl = (app: Express) =>
  Object.freeze({
    user: auth(app),
    product: product(app),
    order: order(app),
  });

export type DSL = ReturnType<typeof dsl>;
