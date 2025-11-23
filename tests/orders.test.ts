import { faker } from '@faker-js/faker/locale/pt_BR';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { OrderStatus } from '../src/order/domain/order/order.entity.js';
import { dsl } from './dsl/dsl.js';

describe('/orders', () => {
  const app = createApp();
  const api = dsl(app);

  async function getAuthToken() {
    const email = faker.internet.email();
    const password = faker.internet.password();
    await api.user.register({ email, password });
    const loginResponse = await api.user.login({ email, password });
    return loginResponse.body.data.token;
  }

  async function createProduct(name: string, price: number, token: string) {
    const response = await api.product.addProduct({ name, price }, token);
    return response.body.data.id;
  }

  describe('POST /', () => {
    it('Creates an order with a single product', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Coffee Beans', 149.99, token);

      const response = await api.order.createOrder(
        {
          items: [{ productId, quantity: 2 }],
        },
        token,
      );

      api.order.assert(response).toBeOrderCreated(299.98, 1);
    });

    it('Creates an order with multiple products', async () => {
      const token = await getAuthToken();
      const coffeeId = await createProduct('Coffee', 100.0, token);
      const teaId = await createProduct('Tea', 50.5, token);

      const response = await api.order.createOrder(
        {
          items: [
            { productId: coffeeId, quantity: 2 },
            { productId: teaId, quantity: 1 },
          ],
        },
        token,
      );

      api.order.assert(response).toBeOrderCreated(250.5, 2);
    });

    it('Fails to create an order without authentication', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Espresso', 89.99, token);

      const response = await api.order.createOrder(
        {
          items: [{ productId, quantity: 1 }],
        },
        'invalid-token',
      );

      api.order.assert(response).toBeUnauthorized();
    });

    it('Fails to create an order with no items', async () => {
      const token = await getAuthToken();

      const response = await api.order.createOrder({ items: [] }, token);

      api.order.assert(response).toBeUnprocessableEntity();
    });

    it('Fails to create an order with invalid product Id', async () => {
      const token = await getAuthToken();

      const response = await api.order.createOrder(
        {
          items: [{ productId: 'not-a-uuid', quantity: 1 }],
        },
        token,
      );

      api.order.assert(response).toBeUnprocessableEntity();
    });

    it('Fails to create an order with non-existent product', async () => {
      const token = await getAuthToken();

      const response = await api.order.createOrder(
        {
          items: [{ productId: '00000000-0000-0000-0000-000000000000', quantity: 1 }],
        },
        token,
      );

      api.order.assert(response).toBeNotFound();
    });

    it('Fails to create an order with zero quantity', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Cappuccino', 120.0, token);

      const response = await api.order.createOrder(
        {
          items: [{ productId, quantity: 0 }],
        },
        token,
      );

      api.order.assert(response).toBeUnprocessableEntity();
    });
  });

  describe('GET /', () => {
    it('Lists orders for authenticated user', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Mocha', 130.0, token);
      await api.order.createOrder({ items: [{ productId, quantity: 1 }] }, token);

      const response = await api.order.listOrders(token);

      api.order.assert(response).toBeOrderList().withLength(1);
    });

    it('Lists orders filtered by status', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Americano', 90.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;
      await api.order.changeOrderStatus(orderId, OrderStatus.PROCESSING, token);

      const response = await api.order.listOrders(token, { status: OrderStatus.PROCESSING });

      const assertion = api.order.assert(response).toBeOrderList();
      assertion.withLength(1);
      assertion.containingOrderWithStatus(OrderStatus.PROCESSING);
    });

    it('Does not list orders from other users', async () => {
      const token1 = await getAuthToken();
      const token2 = await getAuthToken();
      const productId = await createProduct('Flat White', 125.0, token1);
      await api.order.createOrder({ items: [{ productId, quantity: 1 }] }, token1);

      const response = await api.order.listOrders(token2);

      api.order.assert(response).toBeOrderList().withLength(0);
    });

    it('Fails to list orders without authentication', async () => {
      const response = await api.order.listOrders('invalid-token');

      api.order.assert(response).toBeUnauthorized();
    });

    it('Supports pagination with limit', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Macchiato', 95.0, token);
      await api.order.createOrder({ items: [{ productId, quantity: 1 }] }, token);
      await api.order.createOrder({ items: [{ productId, quantity: 1 }] }, token);
      await api.order.createOrder({ items: [{ productId, quantity: 1 }] }, token);

      const response = await api.order.listOrders(token, { limit: 2 });

      const assertion = api.order.assert(response).toBeOrderList();
      assertion.withLength(2);
      expect(response.body.data.hasMore).toBe(true);
      expect(response.body.data.nextCursor).toBeTruthy();
    });
  });

  describe('GET /:id', () => {
    it('Gets order details by Id', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Cortado', 105.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 2 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.getOrder(orderId, token);

      const order = api.order.assert(response).toBeOrderDetails(OrderStatus.PENDING);
      expect(order.totalAmount).toBe(210.0);
      expect(order.items).toHaveLength(1);
    });

    it('Fails to get non-existent order', async () => {
      const token = await getAuthToken();

      const response = await api.order.getOrder('00000000-0000-0000-0000-000000000000', token);

      api.order.assert(response).toBeNotFound();
    });

    it('Fails to get order without authentication', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Ristretto', 80.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.getOrder(orderId, 'invalid-token');

      api.order.assert(response).toBeUnauthorized();
    });
  });

  describe('PUT /:id', () => {
    it('Changes order status from pending to processing', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Lungo', 95.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.changeOrderStatus(orderId, OrderStatus.PROCESSING, token);

      api.order.assert(response).toBeOrderStatusChanged(OrderStatus.PROCESSING);
    });

    it('Changes order status from processing to completed', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Affogato', 140.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;
      await api.order.changeOrderStatus(orderId, OrderStatus.PROCESSING, token);

      const response = await api.order.changeOrderStatus(orderId, OrderStatus.COMPLETED, token);

      api.order.assert(response).toBeOrderStatusChanged(OrderStatus.COMPLETED);
    });

    it('Fails to change order status without authentication', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Irish Coffee', 160.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.changeOrderStatus(
        orderId,
        OrderStatus.PROCESSING,
        'invalid-token',
      );

      api.order.assert(response).toBeUnauthorized();
    });

    it('Fails to change status of non-existent order', async () => {
      const token = await getAuthToken();

      const response = await api.order.changeOrderStatus(
        '00000000-0000-0000-0000-000000000000',
        OrderStatus.PROCESSING,
        token,
      );

      api.order.assert(response).toBeNotFound();
    });
  });

  describe('DELETE /:id', () => {
    it('Cancels a pending order', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Turkish Coffee', 135.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.cancelOrder(orderId, token);

      api.order.assert(response).toBeOrderCancelled();
    });

    it('Fails to cancel order without authentication', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Greek Coffee', 125.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.cancelOrder(orderId, 'invalid-token');

      api.order.assert(response).toBeUnauthorized();
    });

    it('Fails to cancel non-existent order', async () => {
      const token = await getAuthToken();

      const response = await api.order.cancelOrder('00000000-0000-0000-0000-000000000000', token);

      api.order.assert(response).toBeNotFound();
    });
  });

  describe('POST /:id/items', () => {
    it('Adds a product to a pending order', async () => {
      const token = await getAuthToken();
      const coffeeId = await createProduct('Cold Brew', 115.0, token);
      const teaId = await createProduct('Green Tea', 85.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId: coffeeId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.addProductToOrder(
        orderId,
        { productId: teaId, quantity: 2 },
        token,
      );

      api.order.assert(response).toBeProductAddedToOrder(2, 285.0);
    });

    it('Updates total amount when adding product', async () => {
      const token = await getAuthToken();
      const product1Id = await createProduct('Nitro Cold Brew', 150.0, token);
      const product2Id = await createProduct('Iced Latte', 120.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId: product1Id, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.addProductToOrder(
        orderId,
        { productId: product2Id, quantity: 1 },
        token,
      );

      api.order.assert(response).toBeProductAddedToOrder(2, 270.0);
    });

    it('Fails to add product without authentication', async () => {
      const token = await getAuthToken();
      const coffeeId = await createProduct('Iced Americano', 100.0, token);
      const teaId = await createProduct('Chamomile Tea', 75.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId: coffeeId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.addProductToOrder(
        orderId,
        { productId: teaId, quantity: 1 },
        'invalid-token',
      );

      api.order.assert(response).toBeUnauthorized();
    });

    it('Fails to add product to non-existent order', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Matcha Latte', 145.0, token);

      const response = await api.order.addProductToOrder(
        '00000000-0000-0000-0000-000000000000',
        { productId, quantity: 1 },
        token,
      );

      api.order.assert(response).toBeNotFound();
    });

    it('Fails to add non-existent product to order', async () => {
      const token = await getAuthToken();
      const productId = await createProduct('Chai Latte', 110.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.addProductToOrder(
        orderId,
        { productId: '00000000-0000-0000-0000-000000000000', quantity: 1 },
        token,
      );

      api.order.assert(response).toBeNotFound();
    });

    it('Fails to add product with invalid quantity', async () => {
      const token = await getAuthToken();
      const coffeeId = await createProduct('Turmeric Latte', 135.0, token);
      const teaId = await createProduct('Earl Grey', 90.0, token);
      const createResponse = await api.order.createOrder(
        { items: [{ productId: coffeeId, quantity: 1 }] },
        token,
      );
      const orderId = createResponse.body.data.id;

      const response = await api.order.addProductToOrder(
        orderId,
        { productId: teaId, quantity: 0 },
        token,
      );

      api.order.assert(response).toBeUnprocessableEntity();
    });
  });
});
