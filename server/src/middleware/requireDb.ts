import type { RequestHandler } from 'express';
import { isDbUp } from '../config/db.js';

/** Fail fast with 503 instead of letting Mongoose buffer the request until timeout. */
export const requireDb: RequestHandler = (_req, res, next) => {
  if (!isDbUp()) {
    res.status(503).json({ error: 'Our enquiry system is temporarily unavailable. Please try again shortly.' });
    return;
  }
  next();
};
