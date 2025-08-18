import { BaseError } from './BaseError.js';

export class BusinessLogicError extends BaseError {
  readonly statusCode = 422;
  readonly isOperational = true;

  constructor(message: string) {
    super(message);
  }
}
