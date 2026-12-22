import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors.js';

/** Every error reply has the same shape, so the React app can show it the same way. */
export interface ErrorBody {
  error: { code: string; message: string; fields?: Record<string, string> };
}

export const notFoundHandler: RequestHandler = (req, res) => {
  const body: ErrorBody = {
    error: { code: 'NOT_FOUND', message: `No route for ${req.method} ${req.path}` },
  };
  res.status(404).json(body);
};

export function errorHandler(isProduction: boolean): ErrorRequestHandler {
  return (err, _req, res, _next) => {
    // Bad input from the browser: say which field is wrong and why.
    if (err instanceof ZodError) {
      const fields: Record<string, string> = {};
      for (const issue of err.issues) {
        const key = issue.path.join('.') || 'body';
        fields[key] ??= issue.message;
      }
      const body: ErrorBody = {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please check the highlighted fields.',
          fields,
        },
      };
      res.status(400).json(body);
      return;
    }

    // An error we expected (wrong password, not found...).
    if (err instanceof AppError) {
      const body: ErrorBody = { error: { code: err.code, message: err.message } };
      res.status(err.status).json(body);
      return;
    }

    // Broken JSON in the request body (thrown by express.json()).
    if ((err as { type?: string }).type === 'entity.parse.failed') {
      res
        .status(400)
        .json({ error: { code: 'BAD_JSON', message: 'The request body is not valid JSON.' } });
      return;
    }
    if ((err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ error: { code: 'TOO_LARGE', message: 'The request is too large.' } });
      return;
    }

    // Anything else is a bug. Log it for us, but never send stack traces to the browser.
    console.error(err);
    const body: ErrorBody = {
      error: {
        code: 'INTERNAL_ERROR',
        message: isProduction
          ? 'Something went wrong on our side. Please try again.'
          : String((err as Error)?.message ?? err),
      },
    };
    res.status(500).json(body);
  };
}
