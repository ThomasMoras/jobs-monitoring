import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { config } from './config';

interface HealthStatus {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  environment: string;
  version: string;
  services: {
    database: {
      status: 'connected' | 'disconnected' | 'error';
      responseTime?: number;
    };
    memory: {
      used: string;
      total: string;
      percentage: string;
    };
  };
}

export const healthCheck = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Check database connection
    const dbStartTime = Date.now();
    let dbStatus: 'connected' | 'disconnected' | 'error' = 'disconnected';
    let dbResponseTime: number | undefined;

    try {
      if (
        mongoose.connection.readyState === 1 &&
        mongoose.connection.db !== undefined
      ) {
        // Ping the database
        await mongoose.connection.db.admin().ping();
        dbStatus = 'connected';
        dbResponseTime = Date.now() - dbStartTime;
      }
    } catch (error) {
      console.error('Database health check failed:', error);
      dbStatus = 'error';
    }

    // Memory usage
    const memUsage = process.memoryUsage();
    const totalMemory = memUsage.heapTotal;
    const usedMemory = memUsage.heapUsed;
    const memoryPercentage = ((usedMemory / totalMemory) * 100).toFixed(2);

    const healthStatus: HealthStatus = {
      status: dbStatus === 'connected' ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: config.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
      services: {
        database: {
          status: dbStatus,
          responseTime: dbResponseTime,
        },
        memory: {
          used: `${Math.round(usedMemory / 1024 / 1024)} MB`,
          total: `${Math.round(totalMemory / 1024 / 1024)} MB`,
          percentage: `${memoryPercentage}%`,
        },
      },
    };

    const statusCode = healthStatus.status === 'ok' ? 200 : 503;
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    console.error('Health check failed:', error);

    const errorStatus: HealthStatus = {
      status: 'error',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: config.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
      services: {
        database: {
          status: 'error',
        },
        memory: {
          used: 'unknown',
          total: 'unknown',
          percentage: 'unknown',
        },
      },
    };

    res.status(503).json(errorStatus);
  }
};

// Simple health check for Docker health checks
export const simpleHealthCheck = (req: Request, res: Response): void => {
  const isDbConnected = mongoose.connection.readyState === 1;

  if (isDbConnected) {
    res.status(200).json({ status: 'ok' });
  } else {
    res
      .status(503)
      .json({ status: 'error', message: 'Database not connected' });
  }
};
