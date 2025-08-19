import { jest } from '@jest/globals';
export function createMockRequest(overrides = {}) {
    return {
        params: {},
        body: {},
        query: {},
        ...overrides,
    };
}
export function createMockResponse() {
    const mockJson = jest.fn();
    const mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    return {
        status: mockStatus,
        json: mockJson,
    };
}
export function createMockNext() {
    return jest.fn();
}
export function setupMocks() {
    return {
        req: createMockRequest(),
        res: createMockResponse(),
        next: createMockNext(),
    };
}
//# sourceMappingURL=testHelpers.js.map