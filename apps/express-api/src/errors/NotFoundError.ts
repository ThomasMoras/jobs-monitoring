import { BaseError } from './BaseError.js';

export class NotFoundError extends BaseError {
  readonly statusCode = 404;
  readonly isOperational = true;

  constructor(resource?: string) {
    super(resource ? `${resource} not found` : 'Resource not found');
  }
}
