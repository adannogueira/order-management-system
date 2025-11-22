import { StatusCodes } from 'http-status-codes';

export class ApplicationError extends Error {
  constructor(
    message: string,
    public readonly code: StatusCodes,
  ) {
    super(message);
    this.name = 'ApplicationError';
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message: string) {
    super(message, StatusCodes.NOT_FOUND);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends ApplicationError {
  constructor(message: string) {
    super(message, StatusCodes.UNPROCESSABLE_ENTITY);
    this.name = 'ValidationError';
  }
}

export class ConflictError extends ApplicationError {
  constructor(message: string) {
    super(message, StatusCodes.CONFLICT);
    this.name = 'ConflictError';
  }
}
