import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { env } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { errorHandler } from './middleware/errors.js';
import type { RateLimitOptions } from './middleware/rateLimit.js';

export type AppOptions = { rateLimit?: RateLimitOptions; clientDist?: string };

export function createApp(opts: AppOptions = {}): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(compression());

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'img-src': ["'self'", 'data:'],
          'frame-src': ["'self'", 'https://www.google.com', 'https://maps.google.com'],
          'connect-src': ["'self'"],
          'script-src': ["'self'", "'unsafe-inline'"], // prerendered pages inline JSON-LD + the motion flag
          'form-action': ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );

  if (env.CLIENT_ORIGIN) {
    app.use('/api', cors({ origin: env.CLIENT_ORIGIN.split(',').map((s) => s.trim()), methods: ['GET', 'POST'] }));
  }

  app.use('/api', express.json({ limit: '10kb' }));
  app.use('/api', apiRouter(opts.rateLimit));

  // Production: serve the prerendered client build from the same origin.
  const dist = opts.clientDist ?? env.CLIENT_DIST;
  if (dist && existsSync(dist)) {
    app.use(
      express.static(dist, {
        extensions: ['html'],
        redirect: false,
        setHeaders(res, file) {
          if (/[\\/]assets[\\/]/.test(file)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          else if (/\.(avif|webp|jpg|png|svg|woff2)$/.test(file)) res.setHeader('Cache-Control', 'public, max-age=2592000');
          else res.setHeader('Cache-Control', 'no-cache');
        },
      }),
    );
    // Unknown URLs: the prerendered 404 page with a real 404 status (the app then renders NotFound).
    const notFound = existsSync(path.join(dist, '404.html')) ? '404.html' : 'index.html';
    app.use((req, res, next) => {
      if (req.method !== 'GET' || !req.accepts('html')) return next();
      res.status(404).sendFile(path.join(dist, notFound));
    });
  }

  app.use(errorHandler);
  return app;
}
