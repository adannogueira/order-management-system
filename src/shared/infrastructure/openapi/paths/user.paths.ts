import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { LoginInputDto, LoginOutputDto } from '@/user/application/dto/login.dto.js';
import { RegisterInputDto, RegisterOutputDto } from '@/user/application/dto/register.dto.js';
import { WhoAmIOutputDto } from '@/user/application/dto/whoami.dto.js';
import { ErrorResponse, SuccessResponse } from '../utils.js';

export const userPaths: ZodOpenApiPathsObject = {
  '/auth/register': {
    post: {
      summary: 'Create a new user',
      description: 'Creates a new user account with email and password',
      tags: ['Users'],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: RegisterInputDto,
          },
        },
      },
      responses: {
        '201': {
          description: 'User created successfully',
          content: {
            'application/json': {
              schema: SuccessResponse(RegisterOutputDto),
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
        '409': {
          description: 'User already exists',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
  },
  '/auth/login': {
    post: {
      summary: 'User login',
      description: 'Authenticate a user with email and password',
      tags: ['Users'],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: LoginInputDto,
          },
        },
      },
      responses: {
        '200': {
          description: 'Login successful',
          content: {
            'application/json': {
              schema: SuccessResponse(LoginOutputDto),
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
        '404': {
          description: 'Invalid credentials',
          content: {
            'application/json': {
              schema: ErrorResponse,
            },
          },
        },
      },
    },
  },
  '/auth/whoami': {
    get: {
      summary: 'Get current user',
      description: 'Returns the currently authenticated user information',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      responses: {
        '200': {
          description: 'Current user information',
          content: {
            'application/json': {
              schema: SuccessResponse(WhoAmIOutputDto),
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
          description: 'User not found',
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
