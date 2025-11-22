import { randomUUID } from 'node:crypto';
import { faker } from '@faker-js/faker/locale/pt_BR';
import { describe, expect, it } from 'vitest';
import { User } from './user.entity.js';

describe('User', () => {
  it.each([
    ['null', null as unknown as string],
    ['empty', ''],
    ['invalid format', 'invalid-email@'],
  ])('Does not allow creation with %s email', (_, email) => {
    const password = faker.internet.password();

    const tryUserCreation = () => User.create(email, password);

    expect(tryUserCreation).toThrow();
  });

  it.each([
    ['null', null as unknown as string],
    ['empty', ''],
    ['small', '123'],
  ])('Does not allow creation with %s password', (_, password) => {
    const email = faker.internet.email();
    const tryUserCreation = () => User.create(email, password);

    expect(tryUserCreation).toThrow();
  });

  it('Generates id and password hash upon creation', () => {
    const email = faker.internet.email();
    const password = faker.internet.password();

    const user = User.create(email, password);
    const passwordHash = user.password;

    expect(user.email).toBe(email);
    expect(passwordHash).not.toBe(password);
    expect(user.id).toBeTruthy();
  });

  it('Recreates user from stored userdata', () => {
    const id = randomUUID();
    const email = faker.internet.email();
    const hash = faker.string.hexadecimal({ length: 32 });
    const createdAt = new Date();
    const updatedAt = new Date();

    const user = User.from(id, email, hash, createdAt, updatedAt);
    expect(user.id).toBe(id);
    expect(user.password).toBe(hash);
    expect(user.email).toBe(email);
    expect(user.createdAt).toEqual(createdAt);
    expect(user.updatedAt).toEqual(updatedAt);
  });

  it('Compares plain password with stored hash', () => {
    const email = faker.internet.email();
    const password = faker.internet.password();
    const user = User.create(email, password);

    const comparedWithSame = user.comparePassword(password);
    const comparedWithOther = user.comparePassword('other');

    expect(comparedWithSame).toBe(true);
    expect(comparedWithOther).toBe(false);
  });
});
