import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { Order, type OrderItem, OrderStatus } from './order.entity.js';

describe('Order Entity', () => {
  const mockCustomerId = randomUUID();
  const mockProductItem: OrderItem = {
    productId: randomUUID(),
    name: 'Coffee Beans',
    quantity: 2,
    price: 149.99,
  };

  it('Creates an order with pending status and calculates total amount', () => {
    const items: OrderItem[] = [
      { productId: randomUUID(), name: 'Coffee Beans', quantity: 2, price: 100.5 },
      { productId: randomUUID(), name: 'Tea Leaves', quantity: 1, price: 99.5 },
    ];

    const order = Order.create(mockCustomerId, items);

    expect(order.id).toBeTruthy();
    expect(order.customerId).toBe(mockCustomerId);
    expect(order.status).toBe(OrderStatus.PENDING);
    expect(order.items).toHaveLength(2);
    expect(order.totalAmount).toBe(300.5);
  });

  it.each([
    ['invalid UUID', 'not-a-uuid', 'customerId must be a valid UUID'],
    ['empty string', '', 'customerId must be a valid UUID'],
  ])('Does not create order with %s as customerId', (_, customerId, errorMessage) => {
    const tryOrderCreation = () => Order.create(customerId, [mockProductItem]);

    expect(tryOrderCreation).toThrow(errorMessage);
  });

  it('Does not create order with empty items array', () => {
    const tryOrderCreation = () => Order.create(mockCustomerId, []);

    expect(tryOrderCreation).toThrow('order must have at least one item');
  });

  it.each([
    [
      'invalid productId',
      { ...mockProductItem, productId: 'not-a-uuid' },
      'productId must be a valid UUID',
    ],
    ['empty name', { ...mockProductItem, name: '' }, 'product name should not be empty'],
    ['zero quantity', { ...mockProductItem, quantity: 0 }, 'quantity must be a positive integer'],
    [
      'negative quantity',
      { ...mockProductItem, quantity: -1 },
      'quantity must be a positive integer',
    ],
    [
      'decimal quantity',
      { ...mockProductItem, quantity: 1.5 },
      'Invalid input: expected int, received number',
    ],
    ['zero price', { ...mockProductItem, price: 0 }, 'price must be positive'],
    ['negative price', { ...mockProductItem, price: -10 }, 'price must be positive'],
  ])('Does not create order with %s', (_, item, errorMessage) => {
    const tryOrderCreation = () => Order.create(mockCustomerId, [item as OrderItem]);

    expect(tryOrderCreation).toThrow(errorMessage);
  });

  it('Transitions from pending to processing', () => {
    const order = Order.create(mockCustomerId, [mockProductItem]);

    order.changeStatus(OrderStatus.PROCESSING);

    expect(order.status).toBe(OrderStatus.PROCESSING);
  });

  it('Transitions from processing to completed', () => {
    const order = Order.create(mockCustomerId, [mockProductItem]);
    order.changeStatus(OrderStatus.PROCESSING);

    order.changeStatus(OrderStatus.COMPLETED);

    expect(order.status).toBe(OrderStatus.COMPLETED);
  });

  it('Transitions from processing back to pending', () => {
    const order = Order.create(mockCustomerId, [mockProductItem]);
    order.changeStatus(OrderStatus.PROCESSING);

    order.changeStatus(OrderStatus.PENDING);

    expect(order.status).toBe(OrderStatus.PENDING);
  });

  it('Allows cancelling from pending status', () => {
    const order = Order.create(mockCustomerId, [mockProductItem]);

    order.changeStatus(OrderStatus.CANCELLED);

    expect(order.status).toBe(OrderStatus.CANCELLED);
  });

  it.each([
    ['pending to completed', OrderStatus.PENDING, OrderStatus.COMPLETED],
    ['processing to cancelled', OrderStatus.PROCESSING, OrderStatus.CANCELLED],
    ['completed to processing', OrderStatus.COMPLETED, OrderStatus.PROCESSING],
    ['completed to pending', OrderStatus.COMPLETED, OrderStatus.PENDING],
    ['completed to cancelled', OrderStatus.COMPLETED, OrderStatus.CANCELLED],
    ['cancelled to pending', OrderStatus.CANCELLED, OrderStatus.PENDING],
    ['cancelled to processing', OrderStatus.CANCELLED, OrderStatus.PROCESSING],
    ['cancelled to completed', OrderStatus.CANCELLED, OrderStatus.COMPLETED],
  ])('Does not allow transition from %s', (_, fromStatus, toStatus) => {
    const order = Order.from(
      randomUUID(),
      mockCustomerId,
      fromStatus,
      [mockProductItem],
      29998,
      new Date(),
      new Date(),
    );

    const tryChangeStatus = () => order.changeStatus(toStatus);

    expect(tryChangeStatus).toThrow(`Invalid status transition from ${fromStatus} to ${toStatus}`);
  });

  it('Cancels a pending order', () => {
    const order = Order.create(mockCustomerId, [mockProductItem]);

    order.cancel();

    expect(order.status).toBe(OrderStatus.CANCELLED);
  });

  it.each([
    ['processing', OrderStatus.PROCESSING],
    ['completed', OrderStatus.COMPLETED],
    ['cancelled', OrderStatus.CANCELLED],
  ])('Does not allow cancelling %s order', (_, status) => {
    const order = Order.from(
      randomUUID(),
      mockCustomerId,
      status,
      [mockProductItem],
      29998,
      new Date(),
      new Date(),
    );

    const tryCancel = () => order.cancel();

    expect(tryCancel).toThrow('Only pending orders can be cancelled');
  });

  it('Adds a product to a pending order', () => {
    const order = Order.create(mockCustomerId, [mockProductItem]);
    const newItem: OrderItem = {
      productId: randomUUID(),
      name: 'Tea Leaves',
      quantity: 1,
      price: 89.99,
    };
    expect(order.items).toHaveLength(1);

    order.addProduct(newItem);

    expect(order.items).toHaveLength(2);
    expect(order.items.find((item) => item.name === 'Tea Leaves')).toBeDefined();
  });

  it('Updates total amount when adding product', () => {
    const order = Order.create(mockCustomerId, [
      { productId: randomUUID(), name: 'Coffee', quantity: 1, price: 10 },
    ]);

    order.addProduct({
      productId: randomUUID(),
      name: 'Tea',
      quantity: 2,
      price: 5,
    });

    expect(order.totalAmount).toBe(20);
  });

  it.each([
    ['processing', OrderStatus.PROCESSING],
    ['completed', OrderStatus.COMPLETED],
    ['cancelled', OrderStatus.CANCELLED],
  ])('Does not allow adding products to %s order', (_, status) => {
    const order = Order.from(
      randomUUID(),
      mockCustomerId,
      status,
      [mockProductItem],
      29998,
      new Date(),
      new Date(),
    );

    const tryAddProduct = () =>
      order.addProduct({
        productId: randomUUID(),
        name: 'Extra Product',
        quantity: 1,
        price: 19.99,
      });

    expect(tryAddProduct).toThrow('Products can only be added to pending orders');
  });

  it('Recreates order from stored data', () => {
    const id = randomUUID();
    const customerId = randomUUID();
    const status = OrderStatus.PROCESSING;
    const items: OrderItem[] = [
      { productId: randomUUID(), name: 'Coffee', quantity: 2, price: 1499 },
    ];
    const totalAmount = 2998;
    const createdAt = new Date('2025-01-01');
    const updatedAt = new Date('2025-01-02');

    const order = Order.from(id, customerId, status, items, totalAmount, createdAt, updatedAt);

    expect(order.id).toBe(id);
    expect(order.customerId).toBe(customerId);
    expect(order.status).toBe(status);
    expect(order.items).toEqual(items);
    expect(order.totalAmountCents).toBe(2998);
  });

  it('Serializes order to JSON with total amount in dollars', () => {
    const items: OrderItem[] = [
      { productId: randomUUID(), name: 'Coffee', quantity: 2, price: 14.99 },
    ];
    const order = Order.create(mockCustomerId, items);

    const json = order.toJSON();

    expect(json).toEqual({
      id: order.id,
      customerId: order.customerId,
      totalAmount: 29.98,
      status: OrderStatus.PENDING,
      items: [
        {
          productId: items[0].productId,
          name: 'Coffee',
          quantity: 2,
          price: 14.99,
        },
      ],
    });
  });
});
