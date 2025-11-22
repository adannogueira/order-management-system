import type { Express } from 'express';
import { StatusCodes } from 'http-status-codes';
import request from 'supertest';
import { expect } from 'vitest';
import { env } from '../../src/shared/config/env.js';

type ProductDSL = (app: Express) => {
  addProduct(data: { name: string; price: number }, token: string): Promise<request.Response>;
  listProducts(): Promise<request.Response>;
  findProducts(name: string): Promise<request.Response>;
  changePrice(id: string, newPrice: number, token: string): Promise<request.Response>;
  assert: typeof assert;
};

export const product: ProductDSL = (app: Express) => {
  return {
    async addProduct(data: { name: string; price: number }, token: string) {
      return await request(app)
        .post(`${env.API_PREFIX}/products`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: data.name,
          price: data.price,
        });
    },
    async listProducts() {
      return await request(app).get(`${env.API_PREFIX}/products`);
    },
    async findProducts(name: string) {
      return await request(app).get(`${env.API_PREFIX}/products/search`).query({ name });
    },
    async changePrice(id: string, newPrice: number, token: string) {
      return await request(app)
        .patch(`${env.API_PREFIX}/products/${id}/price`)
        .set('Authorization', `Bearer ${token}`)
        .send({ newPrice });
    },
    assert,
  };
};

function assert(response: request.Response) {
  return {
    toBeProductCreated(expectedName: string, expectedPrice: number) {
      expect(response.statusCode).toBe(StatusCodes.CREATED);
      expect(response.body.data.id).toBeTruthy();
      expect(response.body.data.name).toBe(expectedName);
      expect(response.body.data.price).toBe(expectedPrice);
    },
    toBeProductList() {
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(Array.isArray(response.body.data)).toBe(true);
      return {
        withLength(length: number) {
          expect(response.body.data.length).toBe(length);
        },
        containing(name: string, price: number) {
          const product = response.body.data.find(
            (p: { name: string; price: number }) => p.name === name,
          );
          expect(product).toBeTruthy();
          expect(product.price).toBe(price);
        },
      };
    },
    toBeProductSearchResults() {
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(Array.isArray(response.body.data)).toBe(true);
      return {
        withLength(length: number) {
          expect(response.body.data.length).toBe(length);
        },
        containing(name: string) {
          const product = response.body.data.find((p: { name: string }) => p.name === name);
          expect(product).toBeTruthy();
        },
      };
    },
    toBePriceChanged(expectedPrice: number) {
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response.body.data.price).toBe(expectedPrice);
      expect(response.body.data.updatedAt).toBeTruthy();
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
