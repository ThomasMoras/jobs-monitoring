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
export declare function createMockRequest(overrides?: Partial<Request>): MockRequest;
export declare function createMockResponse(): MockResponse;
export declare function createMockNext(): NextFunction;
export declare function setupMocks(): {
    req: MockRequest;
    res: MockResponse;
    next: NextFunction;
};
//# sourceMappingURL=testHelpers.d.ts.map