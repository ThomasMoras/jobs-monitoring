import { BaseError } from './BaseError.js';

export class ValidationError extends BaseError {
  readonly statusCode = 400;
  readonly isOperational = true;
  readonly field?: string | undefined;

  constructor(message: string, field?: string) {
    super(message);
    this.field = field;
  }
}
