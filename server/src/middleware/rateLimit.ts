import { rateLimit } from 'express-rate-limit';

export type RateLimitOptions = { windowMs: number; max: number };

export const DEFAULT_ENQUIRY_LIMIT: RateLimitOptions = { windowMs: 10 * 60 * 1000, max: 5 };

export function enquiryLimiter(opts: RateLimitOptions = DEFAULT_ENQUIRY_LIMIT) {
  return rateLimit({
    windowMs: opts.windowMs,
    limit: opts.max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many requests. Please wait a few minutes and try again, or contact us directly.' },
  });
}
