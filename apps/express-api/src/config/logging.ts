import pino from 'pino';
import { config } from './config.js';
import { Request, Response } from 'express';
// Define log levels
export const LOG_LEVELS = {
  fatal: 60,
  error: 50,
  warn: 40,
  info: 30,
  debug: 20,
  trace: 10,
} as const;

// Create logger configuration based on environment
const createLoggerConfig = () => {
  const baseConfig = {
    level: config.LOG_LEVEL || 'info',

    // Custom timestamp format
    timestamp: pino.stdTimeFunctions.isoTime,

    // Error serialization
    serializers: {
      error: pino.stdSerializers.err,
      req: (req: Request) => ({
        id: req.id,
        method: req.method,
        url: req.url,
        path: req.path,
        parameters: req.params,
        query: req.query,
        headers: {
          host: req.headers?.host,
          'user-agent': req.headers?.['user-agent'],
          'content-type': req.headers?.['content-type'],
          'content-length': req.headers?.['content-length'],
          authorization: req.headers?.authorization ? '[REDACTED]' : undefined,
        },
        remoteAddress: req.ip || req.socket?.remoteAddress,
        remotePort: req.socket?.remotePort,
      }),
      res: (res: Response) => ({
        statusCode: res.statusCode,
        headers: {
          'content-type': res.get?.('content-type'),
          'content-length': res.get?.('content-length'),
        },
      }),
    },

    // Base fields to include in all logs
    base: {
      pid: process.pid,
      hostname: process.env.HOSTNAME || 'unknown',
      service: 'node-api',
      version: process.env.npm_package_version || '1.0.0',
    },

    // Format error objects properly
    formatters: {
      level: (label: string) => {
        return { level: label };
      },
    },
  };

  // Development configuration
  if (config.NODE_ENV === 'development') {
    return {
      ...baseConfig,
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'yyyy-mm-dd HH:MM:ss',
          ignore: 'pid,hostname,service,version',
          singleLine: false,
          hideObject: false,
        },
      },
    };
  }

  // Production configuration
  return {
    ...baseConfig,
    // Remove potentially sensitive base fields in production if needed
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'req.body.password',
        'req.body.token',
        'password',
        'token',
        'secret',
        'apiKey',
      ],
      remove: true,
    },
  };
};

// Create the logger instance
export const logger = pino(createLoggerConfig());

// Child logger factory for different modules
export const createChildLogger = (
  module: string,
  additionalFields?: Record<string, unknown>
) => {
  return logger.child({
    module,
    ...additionalFields,
  });
};

// Utility functions for structured logging
export const logUtils = {
  // Log database operations
  dbOperation: (
    operation: string,
    collection: string,
    duration?: number,
    error?: Error
  ) => {
    const logData = {
      operation,
      collection,
      duration: duration ? `${duration}ms` : undefined,
    };

    if (error) {
      logger.error(
        { ...logData, error },
        `Database operation failed: ${operation} on ${collection}`
      );
    } else {
      logger.info(
        logData,
        `Database operation completed: ${operation} on ${collection}`
      );
    }
  },

  // Log external API calls
  externalApiCall: (
    service: string,
    endpoint: string,
    method: string,
    statusCode?: number,
    duration?: number,
    error?: Error
  ) => {
    const logData = {
      service,
      endpoint,
      method,
      statusCode,
      duration: duration ? `${duration}ms` : undefined,
    };

    if (error) {
      logger.error(
        { ...logData, error },
        `External API call failed: ${method} ${service}${endpoint}`
      );
    } else {
      logger.info(
        logData,
        `External API call completed: ${method} ${service}${endpoint}`
      );
    }
  },

  // Log authentication events
  authEvent: (
    event: string,
    userId?: string,
    ip?: string,
    userAgent?: string
  ) => {
    logger.info(
      {
        event,
        userId,
        ip,
        userAgent,
        category: 'authentication',
      },
      `Auth event: ${event}`
    );
  },

  // Log business logic events
  businessEvent: (event: string, data?: Record<string, unknown>) => {
    logger.info(
      {
        event,
        category: 'business',
        ...data,
      },
      `Business event: ${event}`
    );
  },
};

export default logger;
