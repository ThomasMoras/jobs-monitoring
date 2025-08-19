import { jest } from '@jest/globals';

// Mock logging to avoid console spam during tests
jest.mock('@config/logging.ts', () => ({
  createChildLogger: jest.fn(() => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  })),
  logUtils: {
    businessEvent: jest.fn(),
  },
}));

// Global test timeout
jest.setTimeout(10000);
