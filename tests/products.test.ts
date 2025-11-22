import { faker } from '@faker-js/faker/locale/pt_BR';
import { describe, it } from 'vitest';
import { createApp } from '../src/app.js';
import { dsl } from './dsl/dsl.js';

describe('/products', () => {
  const app = createApp();
  const api = dsl(app);

  async function getAuthToken() {
    const email = faker.internet.email();
    const password = faker.internet.password();
    await api.user.register({ email, password });
    const loginResponse = await api.user.login({ email, password });
    return loginResponse.body.data.token;
  }

  describe('POST /', () => {
    it('Creates a product', async () => {
      const token = await getAuthToken();
      
      const response = await api.product.addProduct(
        { name: 'Premium Coffee Beans', price: 149.99 },
        token,
      );

      api.product.assert(response).toBeProductCreated('Premium Coffee Beans', 149.99);
    });

    it('Fails to create a product whose name already exists (case-insensitive)', async () => {
      const token = await getAuthToken();
      await api.product.addProduct({ name: 'Coffee Beans', price: 100 }, token);

      const response = await api.product.addProduct({ name: 'coffee beans', price: 150 }, token);

      api.product.assert(response).toBeConflict();
    });

    it('Fails to create a product without authentication', async () => {
      const response = await api.product.addProduct(
        { name: 'Caribbean Coffee', price: 100 },
        'invalid-token',
      );

      api.product.assert(response).toBeUnauthorized();
    });

    it('Fails to create a product with invalid price', async () => {
      const token = await getAuthToken();
      
      const response = await api.product.addProduct({ name: 'Free Latte', price: 0 }, token);

      api.product.assert(response).toBeUnprocessableEntity();
    });

    it('Fails to create a product with empty name', async () => {
      const token = await getAuthToken();
      
      const response = await api.product.addProduct({ name: '', price: 100 }, token);

      api.product.assert(response).toBeUnprocessableEntity();
    });
  });

  describe('GET /', () => {
    it('Lists existing products', async () => {
      const token = await getAuthToken();
      await api.product.addProduct({ name: 'Machiatto', price: 99.99 }, token);
      await api.product.addProduct({ name: 'Double Espresso', price: 149.50 }, token);

      const response = await api.product.listProducts();

      api.product
        .assert(response)
        .toBeProductList()
        .containing('Machiatto', 99.99);
      api.product
        .assert(response)
        .toBeProductList()
        .containing('Double Espresso', 149.50);
    });

    it('List is empty when no products exist', async () => {
      const response = await api.product.listProducts();

      api.product
        .assert(response)
        .toBeProductList()
        .withLength(0);
    });
  });

  describe('GET /search', () => {
    it('Finds products by exact name match', async () => {
      const token = await getAuthToken();
      await api.product.addProduct({ name: 'Arabica Coffee Beans', price: 199.99 }, token);

      const response = await api.product.findProducts('Arabica Coffee Beans');

      api.product
        .assert(response)
        .toBeProductSearchResults()
        .withLength(1);
    });

    it('Finds products by mistyped name match', async () => {
      const token = await getAuthToken();
      await api.product.addProduct({ name: 'Colombian Coffee', price: 149.99 }, token);

      const response = await api.product.findProducts('Colmbian Coffe');

      api.product
        .assert(response)
        .toBeProductSearchResults()
        .containing('Colombian Coffee');
    });

    it('Finds products by partial name', async () => {
      const token = await getAuthToken();
      await api.product.addProduct({ name: 'Espresso Blend', price: 89.99 }, token);
      await api.product.addProduct({ name: 'Espresso Machine', price: 599.99 }, token);
      await api.product.addProduct({ name: 'Colombian Coffee', price: 149.99 }, token);

      const response = await api.product.findProducts('Espresso');

      const assertion = api.product.assert(response).toBeProductSearchResults();
      assertion.containing('Espresso Blend');
      assertion.containing('Espresso Machine')
      assertion.withLength(2);
    });

    it('List is empty when no match found', async () => {
      const token = await getAuthToken();
      await api.product.addProduct({ name: 'Espresso Blend', price: 89.99 }, token);

      const response = await api.product.findProducts('Iced Tea');

      api.product
        .assert(response)
        .toBeProductSearchResults()
        .withLength(0);
    });
  });

  describe('PATCH /:id/price', () => {
    it('Changes product price', async () => {
      const token = await getAuthToken();
      const createResponse = await api.product.addProduct(
        { name: 'Cafe au Lait', price: 100 },
        token,
      );
      const productId = createResponse.body.data.id;

      const response = await api.product.changePrice(productId, 249.99, token);

      api.product.assert(response).toBePriceChanged(249.99);
    });

    it('Fails to change price when new price is invalid', async () => {
      const token = await getAuthToken();
      const createResponse = await api.product.addProduct(
        { name: 'Cappuccino', price: 100 },
        token,
      );
      const productId = createResponse.body.data.id;

      const response = await api.product.changePrice(productId, 0, token);

      api.product.assert(response).toBeUnprocessableEntity();
    });

    it('Fails to change price when product does not exist', async () => {
      const token = await getAuthToken();
      const response = await api.product.changePrice(
        '00000000-0000-0000-0000-000000000000',
        100,
        token,
      );

      api.product.assert(response).toBeNotFound();
    });

    it('Fails to update price without authentication', async () => {
      const token = await getAuthToken();
      const createResponse = await api.product.addProduct(
        { name: 'Mocha', price: 100 },
        token,
      );
      const productId = createResponse.body.data.id;

      const response = await api.product.changePrice(productId, 200, 'invalid-token');

      api.product.assert(response).toBeUnauthorized();
    });
  });
});
