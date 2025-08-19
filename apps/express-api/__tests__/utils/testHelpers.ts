import { Request, Response, NextFunction } from 'express';
import { jest } from '@jest/globals';

export interface MockRequest extends Partial<Request> {
  params?: Record<string, string>;
  body?: any;
  query?: any;
}

export interface MockResponse extends Partial<Response> {
  status: jest.MockedFunction<any>;
  json: jest.MockedFunction<any>;
}

export function createMockRequest(
  overrides: Partial<Request> = {}
): MockRequest {
  return {
    params: {},
    body: {},
    query: {},
    ...overrides,
  };
}

export function createMockResponse(): MockResponse {
  const mockJson = jest.fn();
  const mockStatus = jest.fn().mockReturnValue({ json: mockJson });

  return {
    status: mockStatus,
    json: mockJson,
  };
}

export function createMockNext(): NextFunction {
  return jest.fn();
}

// Usage example with helpers
export function setupMocks() {
  return {
    req: createMockRequest(),
    res: createMockResponse(),
    next: createMockNext(),
  };
}
