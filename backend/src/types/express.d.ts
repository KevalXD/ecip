// Augments Express's Request type with the request-scoped ID
// attached by src/middleware/requestId.ts.
export {};

declare global {
  namespace Express {
    interface Request {
      id: string;
      /**
       * Parsed & defaulted query/params produced by the `validate` middleware.
       * Populated because Express 5's `req.query` is a read-only getter and
       * cannot be reassigned in place with coerced/defaulted Zod output.
       */
      validated?: {
        query?: unknown;
        params?: unknown;
      };
    }
  }
}
