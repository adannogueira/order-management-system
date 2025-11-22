import type { Express } from 'express';
import { auth } from './user.dsl.js';

export const dsl = (app: Express) =>
  Object.freeze({
    user: auth(app),
  });

export type DSL = ReturnType<typeof dsl>;
