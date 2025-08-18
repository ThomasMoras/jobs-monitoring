import { BaseError } from './BaseError.js';

export class DatabaseError extends BaseError {
  readonly statusCode = 500;
  readonly isOperational = true;

  constructor(message: string = 'Database operation failed') {
    super(message);
  }
}
