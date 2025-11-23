import { z } from 'zod';
import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { AddOrderInputDto, AddOrderOutputDto } from '@/order/application/dto/add-order.dto.js';
import {
  AddProductToOrderInputDto,
  AddProductToOrderOutputDto,
} from '@/order/application/dto/add-product-to-order.dto.js';
import { CancelOrderOutputDto } from '@/order/application/dto/cancel-order.dto.js';
import {
  ChangeOrderStatusInputDto,
  ChangeOrderStatusOutputDto,
} from '@/order/application/dto/change-order-status.dto.js';
import { GetOrderOutputDto } from '@/order/application/dto/get-order.dto.js';
import {
  ListOrdersInputDto,
  ListOrdersOutputDto,
} from '@/order/application/dto/list-orders.dto.js';
import { ErrorResponse, SuccessResponse } from '../utils.js';

const OrderParamsDto = z
  .object({
    id: z.uuid('Order ID must be a valid UUID'),
  })
  .meta({
    id: 'OrderParamsDto',
    description: 'Order ID path parameter',
  });

export const orderPaths: ZodOpenApiPathsObject = {
  '/orders': {
    post: {
      summary: 'Create a new order',
      description: 'Creates a new order with one or more products',
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: AddOrderInputDto,
          },
        },
      },
      responses: {
        '201': {
          description: 'Order created successfully',
          content: {
            'application/json': {
              schema: SuccessResponse(AddOrderOutputDto),
            },
          },
        },
        '400': {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '401': {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '404': {
          description: 'Product not found',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
    get: {
      summary: 'List orders',
      description: 'Returns a cursor-based paginated list of orders for the authenticated user',
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      requestParams: {
        query: ListOrdersInputDto,
      },
      responses: {
        '200': {
          description: 'Paginated list of orders',
          content: {
            'application/json': {
              schema: SuccessResponse(ListOrdersOutputDto),
            },
          },
        },
        '400': {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '401': {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
  },
  '/orders/{id}': {
    get: {
      summary: 'Get order details',
      description: 'Returns detailed information about a specific order',
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      requestParams: {
        path: OrderParamsDto,
      },
      responses: {
        '200': {
          description: 'Order details',
          content: {
            'application/json': {
              schema: SuccessResponse(GetOrderOutputDto),
            },
          },
        },
        '401': {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '404': {
          description: 'Order not found',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
    put: {
      summary: 'Change order status',
      description: 'Updates the status of an existing order',
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      requestParams: {
        path: OrderParamsDto,
      },
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: ChangeOrderStatusInputDto,
          },
        },
      },
      responses: {
        '200': {
          description: 'Order status updated successfully',
          content: {
            'application/json': {
              schema: SuccessResponse(ChangeOrderStatusOutputDto),
            },
          },
        },
        '400': {
          description: 'Validation error or invalid status transition',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '401': {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '404': {
          description: 'Order not found',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
    delete: {
      summary: 'Cancel an order',
      description: 'Cancels a pending order',
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      requestParams: {
        path: OrderParamsDto,
      },
      responses: {
        '200': {
          description: 'Order cancelled successfully',
          content: {
            'application/json': {
              schema: SuccessResponse(CancelOrderOutputDto),
            },
          },
        },
        '401': {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '404': {
          description: 'Order not found',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '409': {
          description: 'Order cannot be cancelled in its current status',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
  },
  '/orders/{id}/items': {
    post: {
      summary: 'Add product to order',
      description: 'Adds a product to an existing pending order',
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      requestParams: {
        path: OrderParamsDto,
      },
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: AddProductToOrderInputDto,
          },
        },
      },
      responses: {
        '200': {
          description: 'Product added to order successfully',
          content: {
            'application/json': {
              schema: SuccessResponse(AddProductToOrderOutputDto),
            },
          },
        },
        '400': {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '401': {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '404': {
          description: 'Order or product not found',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
        '409': {
          description: 'Products can only be added to pending orders',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
  },
};
