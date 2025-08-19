import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/config.js';
import { logger, createChildLogger } from '@config/logging.js';
import {
  requestLoggingMiddleware,
  healthCheckLoggingMiddleware,
} from '@middleware/loggingHandler.js';
import jobRoute from '@routes/jobRoute.js';

import { routeNotFound } from '@middleware/routeNotFound.js';
import { connectDatabase } from '@config/database.js';
import taskRoute from '@routes/taskRoute.js';
import { errorHandler } from '@middleware/errorHandler.js';

// Create app-specific logger
const appLogger = createChildLogger('app');

const app = express();

// Health check endpoint (before other middleware to avoid unnecessary logging)
app.get('/health', healthCheckLoggingMiddleware, (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.NODE_ENV,
  });
});

// Security middleware
app.use(helmet());

// CORS middleware
app.use(
  cors({
    origin: config.CORS_ORIGIN,
    credentials: true,
  })
);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware (should be early in the middleware stack)
app.use(requestLoggingMiddleware);

// Routes
app.use('/api/jobs', jobRoute);
app.use('/api/tasks', taskRoute);

// 404 handler
app.use(routeNotFound);

// Error handling middleware (should be last)
app.use(errorHandler);

// Graceful shutdown handling
const gracefulShutdown = (signal: string) => {
  appLogger.info(
    {
      signal,
      category: 'shutdown_start',
    },
    `Received ${signal}. Starting graceful shutdown...`
  );

  process.exit(0);
};

// Handle process termination
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', error => {
  logger.fatal(
    {
      error,
      category: 'uncaught_exception',
    },
    'Uncaught Exception occurred'
  );

  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.fatal(
    {
      reason,
      promise,
      category: 'unhandled_rejection',
    },
    'Unhandled Promise Rejection occurred'
  );

  process.exit(1);
});

// Start server
const startServer = async () => {
  try {
    // await connectDB();
    await connectDatabase();

    const server = app.listen(config.PORT, () => {
      appLogger.info(
        {
          port: config.PORT,
          environment: config.NODE_ENV,
          nodeVersion: process.version,
          category: 'server_start',
        },
        `🚀 Server running on port ${config.PORT} in ${config.NODE_ENV} mode`
      );
    });

    // Handle server errors
    server.on('error', error => {
      appLogger.fatal(
        {
          error,
          category: 'server_error',
        },
        'Server error occurred'
      );

      process.exit(1);
    });
  } catch (error) {
    appLogger.fatal(
      {
        error,
        category: 'startup_error',
      },
      'Failed to start server'
    );

    process.exit(1);
  }
};

// Start the application
startServer();
