import { logger } from '../utils/logger.js';

export const errorMiddleware = (err, req, res, next) => {
  logger.error(`Error processing request: ${req.method} ${req.url} - Stack: ${err.stack}`);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};
