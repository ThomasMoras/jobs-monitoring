import { Request, Response } from 'express';
import { createChildLogger } from '../config/logging.js';
import { BaseError } from '@errors/BaseError.js';
import config from '@config/config.js';

const logger = createChildLogger('error-handler');

export function errorHandler(error: Error, req: Request, res: Response): void {
  // Log the error
  logger.error(
    {
      error,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    },
    'Request error'
  );

  // Handle operational errors
  if (error instanceof BaseError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    });
    return;
  }

  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(config.NODE_ENV === 'development' && { stack: error.stack }),
  });
}
