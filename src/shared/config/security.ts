import type { CorsOptions } from 'cors';
import { env } from './env.js';

const ONE_DAY = 24 * 60 * 60;

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin && env.NODE_ENV !== 'production') {
      callback(null, true);
      return;
    }

    const allowedOrigins =
      env.NODE_ENV === 'production'
        ? (process.env.ALLOWED_ORIGINS || '').split(',')
        : ['http://localhost:3000', 'http://localhost:5173'];

    if (allowedOrigins.includes(origin || '')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: ONE_DAY,
};
