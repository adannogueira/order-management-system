import { randomUUID } from 'node:crypto';
import { z } from 'zod';

export type ProductId = string;

export class Product {
  private static readonly nameSchema = z
    .string({ message: 'name should be a string' })
    .min(1, 'name should not be empty')
    .max(255, 'name should not exceed 255 characters')
    .describe('Product name');

  private static readonly priceSchema = z
    .number({ message: 'price should be a number' })
    .positive('price should be greater than 0')
    .describe('Product price');

  private constructor(
    readonly id: ProductId,
    readonly name: string,
    readonly priceInCents: number,
    readonly createdAt: Date,
    readonly updatedAt: Date,
  ) {}

  static create(nameData: string, priceData: number): Product {
    const name = Product.nameSchema.parse(nameData);
    const price = Product.priceSchema.parse(priceData);
    const priceInCents = Product.toCents(price);
    const now = new Date();
    return new Product(randomUUID(), name, priceInCents, now, now);
  }

  static from(
    id: string,
    name: string,
    priceInCents: number,
    createdAt: Date,
    updatedAt: Date,
  ): Product {
    return new Product(id, name, priceInCents, createdAt, updatedAt);
  }

  changePrice(newPrice: number): Product {
    const validatedPrice = Product.priceSchema.parse(newPrice);
    const priceInCents = Product.toCents(validatedPrice);
    return new Product(this.id, this.name, priceInCents, this.createdAt, new Date());
  }

  get price(): number {
    return Product.toDecimal(this.priceInCents);
  }

  private static toCents(price: number): number {
    const priceStr = price.toString();
    const [integerPart, decimalPart = ''] = priceStr.split('.');
    const truncatedDecimals = decimalPart.padEnd(2, '0').slice(0, 2);
    return Number(integerPart + truncatedDecimals);
  }

  private static toDecimal(cents: number): number {
    return cents / 100;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      price: this.price,
    };
  }
}
