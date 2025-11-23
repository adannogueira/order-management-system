import type { ZodOpenApiPathsObject } from 'zod-openapi';
import {
  AddProductInputDto,
  AddProductOutputDto,
} from '@/product/application/dto/add-product.dto.js';
import {
  ChangePriceInputDto,
  ChangePriceOutputDto,
  ChangePriceParamsDto,
} from '@/product/application/dto/change-price.dto.js';
import {
  FindProductInputDto,
  FindProductOutputDto,
} from '@/product/application/dto/find-product.dto.js';
import {
  ListProductsInputDto,
  ListProductsResponseDto,
} from '@/product/application/dto/list-products.dto.js';
import { ErrorResponse, SuccessResponse } from '../utils.js';

export const productPaths: ZodOpenApiPathsObject = {
  '/products': {
    post: {
      summary: 'Add a new product',
      description: 'Creates a new product with name and price',
      tags: ['Products'],
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: AddProductInputDto,
          },
        },
      },
      responses: {
        '201': {
          description: 'Product created successfully',
          content: {
            'application/json': {
              schema: SuccessResponse(AddProductOutputDto),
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
        '409': {
          description: 'Product already exists',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
    get: {
      summary: 'List all products',
      description: 'Returns a cursor-based paginated list of all products',
      tags: ['Products'],
      requestParams: {
        query: ListProductsInputDto,
      },
      responses: {
        '200': {
          description: 'Paginated list of products',
          content: {
            'application/json': {
              schema: SuccessResponse(ListProductsResponseDto),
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
      },
    },
  },
  '/products/{id}/price': {
    patch: {
      summary: 'Change product price',
      description: 'Updates the price of an existing product',
      tags: ['Products'],
      security: [{ bearerAuth: [] }],
      requestParams: {
        path: ChangePriceParamsDto,
      },
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: ChangePriceInputDto,
          },
        },
      },
      responses: {
        '200': {
          description: 'Price updated successfully',
          content: {
            'application/json': {
              schema: SuccessResponse(ChangePriceOutputDto),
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
  },
  '/products/search': {
    get: {
      summary: 'Search products by name',
      description: 'Search for products by name similarity',
      tags: ['Products'],
      requestParams: {
        query: FindProductInputDto,
      },
      responses: {
        '200': {
          description: 'List of matching products (max 10)',
          content: {
            'application/json': {
              schema: SuccessResponse(FindProductOutputDto.array()),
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
      },
    },
  },
};
