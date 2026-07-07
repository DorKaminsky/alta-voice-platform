import type { ErrorRequestHandler } from 'express';
import { logger } from '../logger';

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  logger.error('Unhandled error', { path: req.path, message: err.message });
  res.status(err.status ?? 500).json({ error: err.message ?? 'Internal server error' });
};
