import { describe, expect, it } from 'vitest';
import { Product } from './product.entity.js';
import { randomUUID } from 'node:crypto';

describe('Product Entity', () => {
  it('Creates a product, holding the price in cents internally', () => {
    const name = 'Coffee Beans';
    const priceInCents = 14999;
    
    const product = Product.create(name, 149.99);

    expect(product.id).toBeTruthy();
    expect(product.name).toBe(name);
    expect(product.priceInCents).toBe(priceInCents);
  });

  it('Converts price to dollars on JSON serialization', () => {
    const product = Product.create('Simple Product', 10);

    expect(product.priceInCents).toBe(1000);
    expect(product.toJSON().price).toBe(10);
  });

  it('Truncates prices to 2 decimal places', () => {
    const product = Product.create('Precise Product', 19.999);

    expect(product.priceInCents).toBe(1999);
    expect(product.price).toBe(19.99);
  });

  it.each([
    ['empty', '', 'name should not be empty'],
    ['long (more than 255 chars)', 'a'.repeat(256), 'name should not exceed 255 characters'],
  ])('Does not create product with %s name', (_, name, errorMessage) => {
    expect(() => Product.create(name, 10)).toThrow(errorMessage);
  });


  it.each([
    ['negative', -10, 'price should be greater than 0'],
    ['zero', 0, 'price should be greater than 0'],
    ['invalid', 'invalid' as any, 'price should be a number'],
  ])('Does not create a product with %s price', (_, price, errorMessage) => {
    const tryProductCreation = (price: number) => Product.create('Product', price);
    
    expect(() => tryProductCreation(price)).toThrow(errorMessage);
  });

  it('Updates product price', () => {
    const price = 199.99;
    const product = Product.create('Coffee Beans', 100);
    
    const updated = product.changePrice(price);

    expect(updated.priceInCents).toBe(19999);
    expect(updated.price).toBe(price);
    expect(updated.name).toBe('Coffee Beans');
    expect(updated.id).toBe(product.id);
  });

  it('Does not allow changing price to non-positive values', () => {
    const product = Product.create('Coffee Beans', 100);

    const tryChangingPrice = (newPrice: number) => product.changePrice(newPrice);
    
    expect(() => tryChangingPrice(0)).toThrow('price should be greater than 0');
    expect(() => tryChangingPrice(-50)).toThrow('price should be greater than 0');
  });

  it('Recreates product from stored data', () => {
    const id = randomUUID();
    const name = 'Coffee Beans';
    const priceInCents = 14999;
    const createdAt = new Date();
    const updatedAt = new Date();
    
    const product = Product.from(id, name, priceInCents, createdAt, updatedAt);

    expect(product.id).toBe(id);
    expect(product.name).toBe(name);
    expect(product.priceInCents).toBe(priceInCents);
    expect(product.price).toBe(149.99);
    expect(product.createdAt).toBe(createdAt);
    expect(product.updatedAt).toBe(updatedAt);
  });

  it('Serializes product to json', () => {
    const name = 'Coffee Beans';
    const price = 149.99;
    const product = Product.create(name, price);
    
    const json = product.toJSON();

    expect(json).toEqual({
      id: product.id,
      name: name,
      price: price
    });
  });
});
