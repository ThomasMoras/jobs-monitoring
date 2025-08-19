import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

// Type for validation sources
type ValidationSource = 'body' | 'query' | 'params' | 'headers';

// Enhanced validation options with generics
interface ValidationOptions {
  source?: ValidationSource;
  stripUnknown?: boolean;
  passthrough?: boolean;
}

// Type for request data based on source
type RequestData<S extends ValidationSource> = S extends 'body'
  ? unknown
  : S extends 'query'
    ? Record<string, string | string[] | undefined>
    : S extends 'params'
      ? Record<string, string>
      : S extends 'headers'
        ? Record<string, string | string[] | undefined>
        : unknown;

// Extended Request interface for typed validation
interface TypedRequest<T = unknown> extends Request {
  validatedData?: T;
}

// Main validation middleware with proper generics
export function validateData<T extends z.ZodType>(
  schema: T,
  options: ValidationOptions = {}
) {
  const { source = 'body' } = options;

  return (
    req: TypedRequest<z.infer<T>>,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      // Get data from specified source
      const dataToValidate = getDataFromSource(req, source);

      // Parse and validate with Zod
      const validatedData = schema.parse(dataToValidate);

      // Attach validated data to request for controllers to use
      attachValidatedData(req, source, validatedData);

      // Also store in a typed property for easy access
      req.validatedData = validatedData;

      next();
    } catch (error) {
      // Handle Zod validation errors
      if (error instanceof z.ZodError) {
        const validationError = createValidationError(error, source);
        return next(validationError);
      }
      next(error);
    }
  };
}

// Helper: Get data from request source with proper typing
function getDataFromSource<S extends ValidationSource>(
  req: Request,
  source: S
): RequestData<S> {
  switch (source) {
    case 'body':
      return req.body as RequestData<S>;
    case 'query':
      return req.query as RequestData<S>;
    case 'params':
      return req.params as RequestData<S>;
    case 'headers':
      return req.headers as RequestData<S>;
    default:
      return req.body as RequestData<S>;
  }
}

// Helper: Attach validated data back to request with proper typing
function attachValidatedData<T>(
  req: Request,
  source: ValidationSource,
  data: T
): void {
  switch (source) {
    case 'body':
      (req as Request & { body: T }).body = data;
      break;
    case 'query':
      // For query, we need to work with Express's typing constraints
      // Express expects query to be Record<string, string | string[] | undefined>
      if (isValidQueryType(data)) {
        (req as Request & { query: typeof data }).query = data;
      } else {
        // If validation transforms the data to non-string types, store in validatedData only
        // and keep original query intact for Express compatibility
        Object.assign(req.query, data);
      }
      break;
    case 'params':
      // Similar approach for params - Express expects Record<string, string>
      if (isValidParamsType(data)) {
        (req as Request & { params: typeof data }).params = data;
      } else {
        Object.assign(req.params, data);
      }
      break;
    case 'headers':
      // Headers are typically read-only, so we don't modify them
      break;
  }
}

// Type guards for Express compatibility
function isValidQueryType(
  data: unknown
): data is Record<string, string | string[] | undefined> {
  return (
    typeof data === 'object' &&
    data !== null &&
    Object.values(data as Record<string, unknown>).every(
      value =>
        typeof value === 'string' ||
        typeof value === 'undefined' ||
        (Array.isArray(value) && value.every(item => typeof item === 'string'))
    )
  );
}

function isValidParamsType(data: unknown): data is Record<string, string> {
  return (
    typeof data === 'object' &&
    data !== null &&
    Object.values(data as Record<string, unknown>).every(
      value => typeof value === 'string'
    )
  );
}

// Custom error class for validation errors
export class ValidationError extends Error {
  public readonly statusCode = 400;
  public readonly type = 'validation_error';

  constructor(
    message: string,
    public readonly source: ValidationSource,
    public readonly issues: z.ZodIssue[]
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Helper: Create a structured validation error
function createValidationError(
  zodError: z.ZodError,
  source: ValidationSource
): ValidationError {
  const message = `Validation failed for ${source}`;
  return new ValidationError(message, source, zodError.issues);
}

// Convenience functions for common validation scenarios with proper generics
export const validateBody = <T extends z.ZodType>(
  schema: T,
  options?: Omit<ValidationOptions, 'source'>
) => validateData(schema, { ...options, source: 'body' });

export const validateQuery = <T extends z.ZodType>(
  schema: T,
  options?: Omit<ValidationOptions, 'source'>
) => validateData(schema, { ...options, source: 'query' });

export const validateParams = <T extends z.ZodType>(
  schema: T,
  options?: Omit<ValidationOptions, 'source'>
) => validateData(schema, { ...options, source: 'params' });

export const validateHeaders = <T extends z.ZodType>(
  schema: T,
  options?: Omit<ValidationOptions, 'source'>
) => validateData(schema, { ...options, source: 'headers' });

// Utility type for extracting validated data type from middleware
export type ValidatedData<T extends z.ZodType> = z.infer<T>;

// Example usage types (for documentation)
/*
// Usage example:
const userSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  age: z.number().min(18)
});

// In your route:
app.post('/users', validateBody(userSchema), (req: TypedRequest<z.infer<typeof userSchema>>, res) => {
  // req.body is now typed as { name: string; email: string; age: number }
  // req.validatedData is also available with the same type
  const { name, email, age } = req.body;
});

// Or use the type helper:
type UserData = ValidatedData<typeof userSchema>;
*/
