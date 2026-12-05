import { Router } from 'express';
import { isDbUp } from '../config/db.js';
import { postEnquiry } from '../controllers/enquiries.js';
import { requireDb } from '../middleware/requireDb.js';
import { enquiryLimiter, type RateLimitOptions } from '../middleware/rateLimit.js';
import { apiNotFound } from '../middleware/errors.js';

export function apiRouter(limit?: RateLimitOptions): Router {
  const r = Router();
  r.get('/health', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ ok: true, db: isDbUp() ? 'up' : 'down' });
  });
  r.post('/enquiries', enquiryLimiter(limit), requireDb, postEnquiry);
  r.use(apiNotFound);
  return r;
}
