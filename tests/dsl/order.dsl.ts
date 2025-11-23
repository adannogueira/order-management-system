import type { Express } from 'express';
import { StatusCodes } from 'http-status-codes';
import request from 'supertest';
import { expect } from 'vitest';
import type { OrderStatus } from '../../src/order/domain/order/order.entity.js';
import { env } from '../../src/shared/config/env.js';

type OrderDSL = (app: Express) => {
  createOrder(
    data: { items: Array<{ productId: string; quantity: number }> },
    token: string,
  ): Promise<request.Response>;
  listOrders(
    token: string,
    params?: { status?: OrderStatus; cursor?: string; limit?: number },
  ): Promise<request.Response>;
  getOrder(orderId: string, token: string): Promise<request.Response>;
  changeOrderStatus(orderId: string, status: OrderStatus, token: string): Promise<request.Response>;
  cancelOrder(orderId: string, token: string): Promise<request.Response>;
  addProductToOrder(
    orderId: string,
    data: { productId: string; quantity: number },
    token: string,
  ): Promise<request.Response>;
  assert: typeof assert;
};

export const order: OrderDSL = (app: Express) => {
  return {
    async createOrder(
      data: { items: Array<{ productId: string; quantity: number }> },
      token: string,
    ) {
      return await request(app)
        .post(`${env.API_PREFIX}/orders`)
        .set('Authorization', `Bearer ${token}`)
        .send(data);
    },
    async listOrders(
      token: string,
      params?: { status?: OrderStatus; cursor?: string; limit?: number },
    ) {
      let req = request(app)
        .get(`${env.API_PREFIX}/orders`)
        .set('Authorization', `Bearer ${token}`);

      if (params?.status) {
        req = req.query({ status: params.status });
      }
      if (params?.cursor) {
        req = req.query({ cursor: params.cursor });
      }
      if (params?.limit) {
        req = req.query({ limit: params.limit });
      }

      return await req;
    },
    async getOrder(orderId: string, token: string) {
      return await request(app)
        .get(`${env.API_PREFIX}/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`);
    },
    async changeOrderStatus(orderId: string, status: OrderStatus, token: string) {
      return await request(app)
        .put(`${env.API_PREFIX}/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status });
    },
    async cancelOrder(orderId: string, token: string) {
      return await request(app)
        .delete(`${env.API_PREFIX}/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`);
    },
    async addProductToOrder(
      orderId: string,
      data: { productId: string; quantity: number },
      token: string,
    ) {
      return await request(app)
        .post(`${env.API_PREFIX}/orders/${orderId}/items`)
        .set('Authorization', `Bearer ${token}`)
        .send(data);
    },
    assert,
  };
};

function assert(response: request.Response) {
  return {
    toBeOrderCreated(expectedTotalAmount: number, expectedItemCount: number) {
      expect(response.statusCode).toBe(StatusCodes.CREATED);
      expect(response.body.data.id).toBeTruthy();
      expect(response.body.data.customerId).toBeTruthy();
      expect(response.body.data.status).toBe('pending');
      expect(response.body.data.totalAmount).toBe(expectedTotalAmount);
      expect(response.body.data.items).toHaveLength(expectedItemCount);
    },
    toBeOrderList() {
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(Array.isArray(response.body.data.items)).toBe(true);
      expect(typeof response.body.data.hasMore).toBe('boolean');
      return {
        withLength(length: number) {
          expect(response.body.data.items.length).toBe(length);
        },
        containingOrderWithStatus(status: OrderStatus) {
          const order = response.body.data.items.find(
            (o: { status: OrderStatus }) => o.status === status,
          );
          expect(order).toBeTruthy();
          return order;
        },
        withPagination(hasMore: boolean, nextCursor: string | null) {
          expect(response.body.data.hasMore).toBe(hasMore);
          expect(response.body.data.nextCursor).toBe(nextCursor);
        },
      };
    },
    toBeOrderDetails(expectedStatus: OrderStatus) {
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response.body.data.id).toBeTruthy();
      expect(response.body.data.customerId).toBeTruthy();
      expect(response.body.data.status).toBe(expectedStatus);
      expect(response.body.data.totalAmount).toBeDefined();
      expect(Array.isArray(response.body.data.items)).toBe(true);
      return response.body.data;
    },
    toBeOrderStatusChanged(expectedStatus: OrderStatus) {
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response.body.data.status).toBe(expectedStatus);
      expect(response.body.data.id).toBeTruthy();
    },
    toBeOrderCancelled() {
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response.body.data.status).toBe('cancelled');
    },
    toBeProductAddedToOrder(expectedItemCount: number, expectedTotalAmount: number) {
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response.body.data.items).toHaveLength(expectedItemCount);
      expect(response.body.data.totalAmount).toBe(expectedTotalAmount);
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
    toBeForbidden() {
      expect(response.statusCode).toBe(StatusCodes.FORBIDDEN);
    },
    toBeBadRequest() {
      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
    },
  };
}
