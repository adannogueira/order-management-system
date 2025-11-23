import { randomUUID } from 'node:crypto';
import { z } from 'zod';

export type OrderId = string;
export type CustomerId = string;

export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export class Order {
  private static readonly customerIdSchema = z.uuid('customerId must be a valid UUID');
  private static readonly statusSchema = z.enum(OrderStatus, {
    message: 'status must be one of: pending, processing, completed, cancelled',
  });
  private static readonly itemSchema = z.object({
    productId: z.uuid('productId must be a valid UUID'),
    name: z.string().min(1, 'product name should not be empty'),
    quantity: z.number().int().positive('quantity must be a positive integer'),
    price: z.number().positive('price must be positive'),
  });
  private static readonly itemsSchema = z
    .array(Order.itemSchema)
    .min(1, 'order must have at least one item');

  private constructor(
    readonly id: OrderId,
    readonly customerId: CustomerId,
    private _status: OrderStatus,
    private _items: OrderItem[],
    private totalAmountInCents: number,
    readonly createdAt: Date,
    readonly updatedAt: Date,
  ) {}

  static create(customerId: string, items: OrderItem[]): Order {
    const validatedCustomerId = Order.customerIdSchema.parse(customerId);
    const validatedItems = Order.itemsSchema
      .parse(items)
      .map((item) => ({ ...item, price: Order.toCents(item.price) }));
    const now = new Date();
    const totalAmount = Order.calculateTotalAmount(validatedItems);

    return new Order(
      randomUUID(),
      validatedCustomerId,
      OrderStatus.PENDING,
      validatedItems,
      totalAmount,
      now,
      now,
    );
  }

  static from(
    id: string,
    customerId: string,
    status: OrderStatus,
    items: OrderItem[],
    totalAmount: number,
    createdAt: Date,
    updatedAt: Date,
  ): Order {
    return new Order(id, customerId, status, items, totalAmount, createdAt, updatedAt);
  }

  changeStatus(newStatus: OrderStatus): void {
    const validatedStatus = Order.statusSchema.parse(newStatus);
    if (!this.canTransitionToStatus(validatedStatus)) {
      throw new Error(`Invalid status transition from ${this.status} to ${newStatus}`);
    }
    this._status = validatedStatus;
  }

  cancel(): void {
    if (!this.canTransitionToStatus(OrderStatus.CANCELLED)) {
      throw new Error('Only pending orders can be cancelled');
    }
    this._status = OrderStatus.CANCELLED;
  }

  addProduct(productItem: OrderItem): void {
    if (!this.canAddProducts()) {
      throw new Error('Products can only be added to pending orders');
    }
    const validatedItem = Order.itemSchema.parse(productItem);
    const validatedItemWithCents = { ...validatedItem, price: Order.toCents(validatedItem.price) };
    this._items.push(validatedItemWithCents);
    this.totalAmountInCents = Order.calculateTotalAmount(this._items);
  }

  canAddProducts(): boolean {
    return this.status === OrderStatus.PENDING;
  }

  canTransitionToStatus(newStatus: OrderStatus): boolean {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.COMPLETED, OrderStatus.PENDING],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.CANCELLED]: [],
    };
    const allowedTransitions = validTransitions[this.status];
    return allowedTransitions.includes(newStatus);
  }

  get status(): OrderStatus {
    return this._status;
  }

  get totalAmount(): number {
    return this.totalAmountInCents / 100;
  }

  get totalAmountCents(): number {
    return this.totalAmountInCents;
  }

  get items(): OrderItem[] {
    return this._items;
  }

  private static calculateTotalAmount(items: OrderItem[]): number {
    return items.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);
  }

  private static toCents(price: number): number {
    const priceStr = price.toString();
    const [integerPart, decimalPart = ''] = priceStr.split('.');
    const truncatedDecimals = decimalPart.padEnd(2, '0').slice(0, 2);
    return Number(integerPart + truncatedDecimals);
  }

  toJSON() {
    return {
      id: this.id,
      customerId: this.customerId,
      totalAmount: this.totalAmountInCents / 100,
      status: this.status,
      items: this._items.map((item) => ({ ...item, price: item.price / 100 })),
    };
  }
}
