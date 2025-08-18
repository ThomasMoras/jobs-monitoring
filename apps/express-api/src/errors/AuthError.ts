import { BaseError } from './BaseError.js';

export class AuthError extends BaseError {
  readonly statusCode = 401;
  readonly isOperational = true;

  constructor(message: string = 'Authentication failed') {
    super(message);
  }
}
