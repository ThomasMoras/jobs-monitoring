import { jest } from '@jest/globals';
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
jest.setTimeout(10000);
//# sourceMappingURL=setup.js.map