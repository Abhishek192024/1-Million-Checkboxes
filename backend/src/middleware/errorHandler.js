import { logger } from '../utils/logger.js';

export const notFound = (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler = (error, _req, res, _next) => {
  const status = error.status || 500;
  if (status >= 500) logger.error(error);
  res.status(status).json({
    error: error.message || 'Internal server error',
    details: error.details || undefined
  });
};
