import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

/**
 * Checks req.body against a Zod schema before the route runs.
 * Good input: req.body is replaced by the cleaned value (trimmed, lower-cased, extra keys removed).
 * Bad input: the ZodError goes to the error handler, which answers 400 with each field's problem.
 */
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
}
