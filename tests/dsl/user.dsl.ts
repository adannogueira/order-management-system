import type { Express } from 'express';
import { StatusCodes } from 'http-status-codes';
import request from 'supertest';
import { expect } from 'vitest';
import { env } from '../../src/shared/config/env.js';

type AuthDSL = (app: Express) => {
  register(data: { email: string; password: string }): Promise<request.Response>;
  login(data: { email: string; password: string }): Promise<request.Response>;
  whoAmI(token: string): Promise<request.Response>;
  assert: typeof assert;
};

export const auth: AuthDSL = (app: Express) => {
  return {
    async register(data: { email: string; password: string }) {
      return await request(app).post(`${env.API_PREFIX}/auth/register`).send({
        email: data.email,
        password: data.password,
      });
    },
    async login(data: { email: string; password: string }) {
      return await request(app)
        .post(`${env.API_PREFIX}/auth/login`)
        .send({ email: data.email, password: data.password });
    },
    async whoAmI(token: string) {
      return await request(app)
        .get(`${env.API_PREFIX}/auth/whoami`)
        .set('Authorization', `Bearer ${token}`);
    },
    assert,
  };
};

function assert(response: request.Response) {
  return {
    toBeAccountCreated() {
      expect(response.body.data.id).toBeTruthy();
      expect(response.body.data.email).toBeTruthy();
    },
    toBeLoginSuccessful() {
      expect(response.body.data.user.id).toBeTruthy();
      expect(response.body.data.user.email).toBeTruthy();
      expect(response.body.data.token).toBeTruthy();
    },
    toBeUserFound(expectedEmail: string) {
      expect(response.body.data.id).toBeTruthy();
      expect(response.body.data.email).toBe(expectedEmail);
    },
    toBeUnprocessableEntity() {
      expect(response.statusCode).toBe(StatusCodes.UNPROCESSABLE_ENTITY);
    },
    toBeNotFound() {
      expect(response.statusCode).toBe(StatusCodes.NOT_FOUND);
    },
    toBeUnauthorized() {
      expect(response.statusCode).toBe(StatusCodes.UNAUTHORIZED);
    },
    toBeConflict() {
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
    },
  };
}
