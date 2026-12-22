import { rateLimit } from 'express-rate-limit';

/**
 * Slows down password guessing: each IP may try log in / sign up `max` times per 15 minutes.
 * After that the server answers 429 until the window resets.
 */
export function authRateLimit(max: number) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many tries. Please wait 15 minutes and try again.',
      },
    },
  });
}
