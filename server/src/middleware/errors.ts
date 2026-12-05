import type { ErrorRequestHandler, RequestHandler } from 'express';

export const apiNotFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Not found.' });
};

/** Final error handler: maps known errors, never leaks stack traces. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = typeof err?.status === 'number' ? err.status : typeof err?.statusCode === 'number' ? err.statusCode : 500;

  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Your message is too long. Please shorten it and try again.' });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'The request could not be read.' });
    return;
  }
  if (err?.name === 'MongoServerSelectionError' || err?.name === 'MongoNotConnectedError' || err?.name === 'MongooseServerSelectionError') {
    res.status(503).json({ error: 'Our enquiry system is temporarily unavailable. Please try again shortly.' });
    return;
  }

  if (status >= 500) console.error('[error]', err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on our side. Please try again.' : err.message ?? 'Request failed.' });
};
