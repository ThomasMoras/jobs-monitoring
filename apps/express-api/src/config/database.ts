import mongoose from 'mongoose';
import config from './config';
import { createChildLogger } from './logging';

const appLogger = createChildLogger('database');

export const connectDatabase = async (): Promise<void> => {
  try {
    const options = {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      //bufferMaxEntries: 0, // Disable mongoose buffering
      bufferCommands: false, // Disable mongoose buffering
      autoIndex: config.NODE_ENV === 'development' ? true : false,
    };
    console.log(config.MONGODB_URI);
    const conn = await mongoose.connect(config.MONGODB_URI, options);

    /*     console.log(`✅ Connected to MongoDB successfully (${config.NODE_ENV})`);
    console.log(
      `📊 Database: ${config.MONGODB_URI.split('/').pop()?.split('?')[0]}`
    ); */

    appLogger.info(
      {
        host: conn.connection.host,
        port: conn.connection.port,
        name: conn.connection.name,
        category: 'database_connection_success',
      },
      `MongoDB connected: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`
    );
    // Handle connection events
    mongoose.connection.on('error', error => {
      // console.error('❌ MongoDB connection error:', error);
      appLogger.fatal(
        {
          error,
          category: 'database_connection_error',
        },
        'MongoDB connection failed'
      );
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        console.log('📴 MongoDB connection closed due to app termination');
        process.exit(0);
      } catch (error) {
        console.error('❌ Error during graceful shutdown:', error);
        process.exit(1);
      }
    });
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error);
    console.error(
      `🔗 Connection string: ${config.MONGODB_URI.replace(/\/\/.*:.*@/, '//***:***@')}`
    );
    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
    console.log('📴 MongoDB connection closed');
  } catch (error) {
    console.error('❌ Error closing MongoDB connection:', error);
  }
};
