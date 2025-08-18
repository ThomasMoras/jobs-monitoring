import { Logger } from 'pino';

declare global {
  namespace Express {
    interface Request {
      id: string;
      logger: Logger;
      startTime: number;
    }
  }
}
