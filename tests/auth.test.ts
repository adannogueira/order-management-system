import { faker } from '@faker-js/faker/locale/pt_BR';
import { describe, it } from 'vitest';
import { createApp } from '../src/app.js';
import { dsl } from './dsl/dsl.js';

describe('/auth', () => {
  const app = createApp();
  const api = dsl(app);

  describe('POST /register', () => {
    it('User creates account', async () => {
      const response = await api.user.register({
        email: faker.internet.email(),
        password: faker.internet.password(),
      });

      api.user.assert(response).toBeAccountCreated();
    });

    it('User fails to create account with registered email', async () => {
      const email = faker.internet.email();
      await api.user.register({ email, password: faker.internet.password() });

      const response = await api.user.register({ email, password: faker.internet.password() });

      api.user.assert(response).toBeConflict();
    });

    it('User fails to create account with invalid data', async () => {
      const response = await api.user.register({ email: 'invalidemail', password: 'short' });

      api.user.assert(response).toBeUnprocessableEntity();
    });
  });

  describe('POST /login', () => {
    it('User logs in successfully', async () => {
      const email = faker.internet.email();
      const password = faker.internet.password();
      await api.user.register({ email, password });

      const response = await api.user.login({ email, password });

      api.user.assert(response).toBeLoginSuccessful();
    });

    it('User fails to login with wrong password', async () => {
      const email = faker.internet.email();
      const password = faker.internet.password();
      await api.user.register({ email, password });

      const response = await api.user.login({ email, password: 'wrongpassword' });

      api.user.assert(response).toBeUnprocessableEntity();
    });
  });

  describe('GET /me', () => {
    it('Get current user info', async () => {
      const email = faker.internet.email();
      const password = faker.internet.password();
      await api.user.register({ email, password });
      const loginResponse = await api.user.login({ email, password });
      const token = loginResponse.body.data.token;

      const response = await api.user.whoAmI(token);

      api.user.assert(response).toBeUserFound(email);
    });

    it('Cannot get user info with invalid token', async () => {
      const response = await api.user.whoAmI('invalidtoken');

      api.user.assert(response).toBeUnauthorized();
    });
  });
});
