import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { logger, createChildLogger } from '../config/logging.js';

// Type definitions for response body
type ResponseBody =
  | string
  | Buffer
  | object
  | number
  | boolean
  | null
  | undefined;

export const requestLoggingMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Generate unique request ID
  const requestId = randomUUID();
  req.id = requestId;
  req.startTime = Date.now();

  // Create child logger with request context
  req.logger = createChildLogger('request', {
    requestId,
    method: req.method,
    url: req.url,
    path: req.path,
  });

  // Log incoming request
  req.logger.info(
    {
      req: {
        method: req.method,
        url: req.url,
        path: req.path,
        headers: req.headers,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
      },
      phase: 'request_start',
    },
    `Incoming ${req.method} ${req.url}`
  );

  // Capture response details
  const originalSend = res.send.bind(res);
  const originalJson = res.json.bind(res);
  let responseBody: ResponseBody;
  let responseSize = 0;

  // Override res.send to capture response data
  res.send = function (body: ResponseBody): Response {
    responseBody = body;

    if (Buffer.isBuffer(body)) {
      responseSize = body.length;
    } else if (typeof body === 'string') {
      responseSize = Buffer.byteLength(body, 'utf8');
    } else if (body !== null && body !== undefined) {
      const bodyString =
        typeof body === 'object' ? JSON.stringify(body) : String(body);
      responseSize = Buffer.byteLength(bodyString, 'utf8');
    } else {
      responseSize = 0;
    }

    return originalSend(body);
  };

  // Override res.json to capture JSON responses
  res.json = function (body: unknown): Response {
    responseBody = body as ResponseBody;
    const jsonString = JSON.stringify(body ?? {});
    responseSize = Buffer.byteLength(jsonString, 'utf8');
    return originalJson(body);
  };

  // Helper function to safely serialize response body for logging
  const getResponseBodyPreview = (
    body: ResponseBody,
    maxLength = 500
  ): string | undefined => {
    if (body === null || body === undefined) return undefined;

    try {
      let preview: string;
      if (Buffer.isBuffer(body)) {
        preview = '[Buffer data]';
      } else if (typeof body === 'object') {
        preview = JSON.stringify(body);
      } else {
        preview = String(body);
      }

      return preview.length > maxLength
        ? preview.slice(0, maxLength) + '...'
        : preview;
    } catch (error) {
      return `Unable to serialize response body ${error}`;
    }
  };

  // Log response when request finishes
  res.on('finish', () => {
    const duration = Date.now() - req.startTime;
    const statusCode = res.statusCode;

    // Determine log level based on status code
    let logLevel: 'info' | 'warn' | 'error' = 'info';
    if (statusCode >= 400 && statusCode < 500) {
      logLevel = 'warn';
    } else if (statusCode >= 500) {
      logLevel = 'error';
    }

    // Create serializable response object
    const serializableResponse = {
      statusCode,
      responseSize,
      headers: res.getHeaders() as Record<
        string,
        string | string[] | number | undefined
      >,
      bodyPreview: getResponseBodyPreview(responseBody),
    };

    // Log response
    req.logger[logLevel](
      {
        res: serializableResponse,
        phase: 'request_end',
        duration,
        statusCode,
      },
      `${req.method} ${req.url} ${statusCode} - ${duration}ms (${responseSize} bytes)`
    );

    // Log slow requests (> 1 second)
    if (duration > 1000) {
      req.logger.warn(
        {
          duration,
          threshold: 1000,
          category: 'performance',
        },
        `Slow request detected: ${req.method} ${req.url} took ${duration}ms`
      );
    }
  });

  // Log request errors
  res.on('error', (error: Error) => {
    // Create a serializable error object
    const serializableError = {
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: (error as NodeJS.ErrnoException).code,
    };

    req.logger.error(
      {
        error: serializableError,
        phase: 'request_error',
        duration: Date.now() - req.startTime,
      },
      `Request error: ${req.method} ${req.url}`
    );
  });

  // Continue to next middleware
  next();
};

// Health check middleware (minimal logging)
export const healthCheckLoggingMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Skip detailed logging for health checks
  if (req.path === '/health' || req.path === '/ping') {
    logger.debug(
      {
        method: req.method,
        path: req.path,
        category: 'health_check',
      },
      'Health check request'
    );
  }
  next();
};

// Skip logging middleware for specific routes
export const skipLogging = (paths: string[]) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void | ReturnType<typeof requestLoggingMiddleware> => {
    if (paths.includes(req.path)) {
      return next();
    }
    return requestLoggingMiddleware(req, res, next);
  };
};

export default {
  requestLoggingMiddleware,
  healthCheckLoggingMiddleware,
  skipLogging,
} as const;
