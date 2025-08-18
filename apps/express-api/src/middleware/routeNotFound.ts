import { logger } from '../config/logging.js';
import { Request, Response } from 'express';

export function routeNotFound(req: Request, res: Response): void {
  logger.warn(
    {
      method: req.method,
      url: req.url,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      category: 'route_not_found',
    },
    `404 - Route not found: ${req.method} ${req.url}`
  );

  // Send 404 response
  res.status(404).json({
    error: {
      message: 'Route not found',
      path: req.path,
      method: req.method,
    },
  });
}
