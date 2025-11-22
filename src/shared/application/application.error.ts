import type { StatusCodes } from 'http-status-codes';

export class ApplicationError extends Error {
  constructor(
    message: string,
    public readonly code: StatusCodes,
  ) {
    super(message);
    this.name = 'ApplicationError';
  }
}
