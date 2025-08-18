import { BaseError } from './BaseError.js';

export { BaseError } from './BaseError.js';
export { NotFoundError } from './NotFoundError.js';
export { ValidationError } from './ValidationError.js';
export { DatabaseError } from './DatabaseError.js';
export { AuthError } from './AuthError.js';
export { BusinessLogicError } from './BusinessLogicError.js';

// Helper function to check if error is operational
export function isOperationalError(error: Error): boolean {
  if (error instanceof BaseError) {
    return error.isOperational;
  }
  return false;
}
